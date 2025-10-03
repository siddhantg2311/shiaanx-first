from fastapi import FastAPI, APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timedelta, timezone
import jwt
from passlib.context import CryptContext
import shutil

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI(title="ShiaanX RFQ Platform")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Security
security = HTTPBearer()
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
SECRET_KEY = "shiaanx_secret_key_2025"  # In production, use environment variable
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

# Create upload directory
UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)

# Models
class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    full_name: str
    company_name: Optional[str] = None
    phone: Optional[str] = None
    role: str = "customer"  # customer or admin
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    is_active: bool = True

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    full_name: str
    company_name: Optional[str] = None
    phone: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str
    user: User

class RFQ(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    customer_id: str
    project_name: str
    description: str
    material: str
    surface_finish: str
    quantity: int
    delivery_date: str
    manufacturing_process: str  # "cnc_machining" or "3d_printing"
    files: List[str] = []  # File paths
    status: str = "pending"  # pending, quoted, accepted, rejected
    quote_amount: Optional[float] = None
    quote_notes: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class RFQCreate(BaseModel):
    project_name: str
    description: str
    material: str
    surface_finish: str
    quantity: int
    delivery_date: str
    manufacturing_process: str

class RFQQuote(BaseModel):
    quote_amount: float
    quote_notes: Optional[str] = None

# Utility functions
def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    # Ensure password is not longer than 72 bytes for bcrypt
    if len(password.encode('utf-8')) > 72:
        password = password[:72]
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise credentials_exception
    except jwt.PyJWTError:
        raise credentials_exception
    
    user = await db.users.find_one({"id": user_id})
    if user is None:
        raise credentials_exception
    return User(**user)

# Authentication Routes
@api_router.post("/auth/register", response_model=Token)
async def register(user_data: UserCreate):
    # Check if user already exists
    existing_user = await db.users.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Hash password and create user
    hashed_password = get_password_hash(user_data.password)
    user_dict = user_data.dict(exclude={"password"})
    user_obj = User(**user_dict)
    
    # Store user with hashed password
    user_to_store = user_obj.dict()
    user_to_store["hashed_password"] = hashed_password
    await db.users.insert_one(user_to_store)
    
    # Create access token
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user_obj.id}, expires_delta=access_token_expires
    )
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user_obj
    }

@api_router.post("/auth/login", response_model=Token)
async def login(user_data: UserLogin):
    user = await db.users.find_one({"email": user_data.email})
    if not user or not verify_password(user_data.password, user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user["id"]}, expires_delta=access_token_expires
    )
    
    user_obj = User(**user)
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user_obj
    }

@api_router.get("/auth/me", response_model=User)
async def get_me(current_user: User = Depends(get_current_user)):
    return current_user

# RFQ Routes
@api_router.post("/rfqs", response_model=RFQ)
async def create_rfq(
    rfq_data: RFQCreate,
    current_user: User = Depends(get_current_user)
):
    rfq_dict = rfq_data.dict()
    rfq_dict["customer_id"] = current_user.id
    rfq_obj = RFQ(**rfq_dict)
    
    await db.rfqs.insert_one(rfq_obj.dict())
    return rfq_obj

@api_router.post("/rfqs/{rfq_id}/files")
async def upload_rfq_files(
    rfq_id: str,
    files: List[UploadFile] = File(...),
    current_user: User = Depends(get_current_user)
):
    # Verify RFQ belongs to user
    rfq = await db.rfqs.find_one({"id": rfq_id, "customer_id": current_user.id})
    if not rfq:
        raise HTTPException(status_code=404, detail="RFQ not found")
    
    uploaded_files = []
    for file in files:
        file_extension = Path(file.filename).suffix.lower()
        allowed_extensions = {".step", ".dwg", ".iges", ".stl", ".pdf", ".doc", ".docx", ".txt"}
        
        if file_extension not in allowed_extensions:
            raise HTTPException(
                status_code=400, 
                detail=f"File type {file_extension} not supported"
            )
        
        file_path = UPLOAD_DIR / f"{rfq_id}_{uuid.uuid4()}{file_extension}"
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        uploaded_files.append(str(file_path))
    
    # Update RFQ with file paths
    await db.rfqs.update_one(
        {"id": rfq_id},
        {"$push": {"files": {"$each": uploaded_files}}}
    )
    
    return {"message": "Files uploaded successfully", "files": uploaded_files}

@api_router.get("/rfqs", response_model=List[RFQ])
async def get_rfqs(current_user: User = Depends(get_current_user)):
    if current_user.role == "admin":
        rfqs = await db.rfqs.find().to_list(1000)
    else:
        rfqs = await db.rfqs.find({"customer_id": current_user.id}).to_list(1000)
    
    return [RFQ(**rfq) for rfq in rfqs]

@api_router.get("/rfqs/{rfq_id}", response_model=RFQ)
async def get_rfq(rfq_id: str, current_user: User = Depends(get_current_user)):
    query = {"id": rfq_id}
    if current_user.role != "admin":
        query["customer_id"] = current_user.id
    
    rfq = await db.rfqs.find_one(query)
    if not rfq:
        raise HTTPException(status_code=404, detail="RFQ not found")
    
    return RFQ(**rfq)

# Admin Routes
@api_router.put("/admin/rfqs/{rfq_id}/quote")
async def update_rfq_quote(
    rfq_id: str,
    quote_data: RFQQuote,
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    update_data = {
        "quote_amount": quote_data.quote_amount,
        "quote_notes": quote_data.quote_notes,
        "status": "quoted",
        "updated_at": datetime.now(timezone.utc)
    }
    
    result = await db.rfqs.update_one(
        {"id": rfq_id},
        {"$set": update_data}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="RFQ not found")
    
    return {"message": "Quote updated successfully"}

@api_router.put("/admin/rfqs/{rfq_id}/status")
async def update_rfq_status(
    rfq_id: str,
    status_update: dict,
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    result = await db.rfqs.update_one(
        {"id": rfq_id},
        {"$set": {"status": status_update["status"], "updated_at": datetime.now(timezone.utc)}}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="RFQ not found")
    
    return {"message": "Status updated successfully"}

# Health check
@api_router.get("/")
async def root():
    return {"message": "ShiaanX RFQ Platform API"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Create demo users on startup
@app.on_event("startup")
async def create_demo_users():
    try:
        # Check if admin user exists
        admin_exists = await db.users.find_one({"email": "admin@shiaanx.com"})
        if not admin_exists:
            admin_user = User(
                email="admin@shiaanx.com",
                full_name="Admin User",
                company_name="ShiaanX",
                role="admin"
            )
            admin_dict = admin_user.dict()
            admin_dict["hashed_password"] = get_password_hash("admin123")
            await db.users.insert_one(admin_dict)
            logger.info("Demo admin user created: admin@shiaanx.com / admin123")

        # Check if customer user exists  
        customer_exists = await db.users.find_one({"email": "customer@shiaanx.com"})
        if not customer_exists:
            customer_user = User(
                email="customer@shiaanx.com",
                full_name="Demo Customer",
                company_name="Demo Company",
                phone="+1 (555) 123-4567",
                role="customer"
            )
            customer_dict = customer_user.dict()
            customer_dict["hashed_password"] = get_password_hash("customer123")
            await db.users.insert_one(customer_dict)
            logger.info("Demo customer user created: customer@shiaanx.com / customer123")
            
    except Exception as e:
        logger.error(f"Error creating demo users: {e}")

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()