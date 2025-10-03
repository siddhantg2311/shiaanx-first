import requests
import sys
import json
from datetime import datetime, timedelta
import tempfile
import os

class ShiaanXAPITester:
    def __init__(self, base_url="https://shyanix-cnc-hub.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.admin_token = None
        self.customer_token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED")
        else:
            print(f"❌ {name} - FAILED: {details}")
        
        self.test_results.append({
            "test": name,
            "success": success,
            "details": details
        })

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None, files=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        if headers:
            test_headers.update(headers)

        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers)
            elif method == 'POST':
                if files:
                    # Remove Content-Type for multipart/form-data
                    test_headers.pop('Content-Type', None)
                    response = requests.post(url, data=data, files=files, headers=test_headers)
                else:
                    response = requests.post(url, json=data, headers=test_headers)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers)

            success = response.status_code == expected_status
            details = f"Status: {response.status_code}, Expected: {expected_status}"
            
            if not success:
                try:
                    error_detail = response.json()
                    details += f", Response: {error_detail}"
                except:
                    details += f", Response: {response.text[:200]}"

            self.log_test(name, success, details)
            
            if success:
                try:
                    return response.json()
                except:
                    return {"status": "success"}
            else:
                return None

        except Exception as e:
            self.log_test(name, False, f"Exception: {str(e)}")
            return None

    def test_health_check(self):
        """Test API health check"""
        return self.run_test("API Health Check", "GET", "", 200)

    def test_admin_login(self):
        """Test admin login"""
        result = self.run_test(
            "Admin Login",
            "POST",
            "auth/login",
            200,
            data={"email": "admin@shiaanx.com", "password": "admin123"}
        )
        if result and 'access_token' in result:
            self.admin_token = result['access_token']
            return True
        return False

    def test_customer_login(self):
        """Test customer login"""
        result = self.run_test(
            "Customer Login",
            "POST",
            "auth/login",
            200,
            data={"email": "customer@shiaanx.com", "password": "customer123"}
        )
        if result and 'access_token' in result:
            self.customer_token = result['access_token']
            return True
        return False

    def test_invalid_login(self):
        """Test invalid login credentials"""
        return self.run_test(
            "Invalid Login",
            "POST",
            "auth/login",
            401,
            data={"email": "invalid@test.com", "password": "wrongpassword"}
        )

    def test_user_registration(self):
        """Test new user registration"""
        test_email = f"test_user_{datetime.now().strftime('%H%M%S')}@test.com"
        return self.run_test(
            "User Registration",
            "POST",
            "auth/register",
            200,
            data={
                "email": test_email,
                "password": "testpass123",
                "full_name": "Test User",
                "company_name": "Test Company",
                "phone": "+1234567890"
            }
        )

    def test_duplicate_registration(self):
        """Test duplicate email registration"""
        return self.run_test(
            "Duplicate Registration",
            "POST",
            "auth/register",
            400,
            data={
                "email": "admin@shiaanx.com",  # Already exists
                "password": "testpass123",
                "full_name": "Test User"
            }
        )

    def test_auth_me_customer(self):
        """Test getting current user info (customer)"""
        if not self.customer_token:
            self.log_test("Auth Me (Customer)", False, "No customer token available")
            return None
            
        return self.run_test(
            "Auth Me (Customer)",
            "GET",
            "auth/me",
            200,
            headers={"Authorization": f"Bearer {self.customer_token}"}
        )

    def test_auth_me_admin(self):
        """Test getting current user info (admin)"""
        if not self.admin_token:
            self.log_test("Auth Me (Admin)", False, "No admin token available")
            return None
            
        return self.run_test(
            "Auth Me (Admin)",
            "GET",
            "auth/me",
            200,
            headers={"Authorization": f"Bearer {self.admin_token}"}
        )

    def test_create_rfq(self):
        """Test creating an RFQ"""
        if not self.customer_token:
            self.log_test("Create RFQ", False, "No customer token available")
            return None

        delivery_date = (datetime.now() + timedelta(days=30)).strftime('%Y-%m-%d')
        
        result = self.run_test(
            "Create RFQ",
            "POST",
            "rfqs",
            200,
            data={
                "project_name": "Test CNC Project",
                "description": "Test project for API testing",
                "material": "Aluminum 6061",
                "surface_finish": "As Machined",
                "quantity": 10,
                "delivery_date": delivery_date,
                "manufacturing_process": "cnc_machining"
            },
            headers={"Authorization": f"Bearer {self.customer_token}"}
        )
        
        if result and 'id' in result:
            return result['id']
        return None

    def test_file_upload(self, rfq_id):
        """Test file upload to RFQ"""
        if not self.customer_token or not rfq_id:
            self.log_test("File Upload", False, "No customer token or RFQ ID available")
            return False

        # Create a temporary test file
        with tempfile.NamedTemporaryFile(mode='w', suffix='.txt', delete=False) as f:
            f.write("This is a test file for RFQ upload")
            temp_file_path = f.name

        try:
            with open(temp_file_path, 'rb') as f:
                files = {'files': ('test_file.txt', f, 'text/plain')}
                result = self.run_test(
                    "File Upload",
                    "POST",
                    f"rfqs/{rfq_id}/files",
                    200,
                    files=files,
                    headers={"Authorization": f"Bearer {self.customer_token}"}
                )
            return result is not None
        finally:
            os.unlink(temp_file_path)

    def test_get_rfqs_customer(self):
        """Test getting RFQs as customer"""
        if not self.customer_token:
            self.log_test("Get RFQs (Customer)", False, "No customer token available")
            return None
            
        return self.run_test(
            "Get RFQs (Customer)",
            "GET",
            "rfqs",
            200,
            headers={"Authorization": f"Bearer {self.customer_token}"}
        )

    def test_get_rfqs_admin(self):
        """Test getting all RFQs as admin"""
        if not self.admin_token:
            self.log_test("Get RFQs (Admin)", False, "No admin token available")
            return None
            
        return self.run_test(
            "Get RFQs (Admin)",
            "GET",
            "rfqs",
            200,
            headers={"Authorization": f"Bearer {self.admin_token}"}
        )

    def test_add_quote(self, rfq_id):
        """Test adding quote to RFQ (admin only)"""
        if not self.admin_token or not rfq_id:
            self.log_test("Add Quote", False, "No admin token or RFQ ID available")
            return False

        return self.run_test(
            "Add Quote",
            "PUT",
            f"admin/rfqs/{rfq_id}/quote",
            200,
            data={
                "quote_amount": 1500.00,
                "quote_notes": "Test quote for API testing"
            },
            headers={"Authorization": f"Bearer {self.admin_token}"}
        )

    def test_update_status(self, rfq_id):
        """Test updating RFQ status (admin only)"""
        if not self.admin_token or not rfq_id:
            self.log_test("Update Status", False, "No admin token or RFQ ID available")
            return False

        return self.run_test(
            "Update Status",
            "PUT",
            f"admin/rfqs/{rfq_id}/status",
            200,
            data={"status": "accepted"},
            headers={"Authorization": f"Bearer {self.admin_token}"}
        )

    def test_unauthorized_access(self):
        """Test unauthorized access to protected endpoints"""
        success = True
        
        # Test accessing RFQs without token
        result = self.run_test(
            "Unauthorized RFQ Access",
            "GET",
            "rfqs",
            401
        )
        if result is not None:
            success = False

        # Test admin endpoint with customer token
        if self.customer_token:
            result = self.run_test(
                "Customer Access to Admin Endpoint",
                "PUT",
                "admin/rfqs/test-id/quote",
                403,
                data={"quote_amount": 100},
                headers={"Authorization": f"Bearer {self.customer_token}"}
            )
            if result is not None:
                success = False

        return success

    def run_all_tests(self):
        """Run all API tests"""
        print("🚀 Starting ShiaanX API Tests")
        print("=" * 50)

        # Health check
        self.test_health_check()

        # Authentication tests
        admin_login_success = self.test_admin_login()
        customer_login_success = self.test_customer_login()
        self.test_invalid_login()
        self.test_user_registration()
        self.test_duplicate_registration()

        # User info tests
        if admin_login_success:
            self.test_auth_me_admin()
        if customer_login_success:
            self.test_auth_me_customer()

        # RFQ workflow tests
        rfq_id = None
        if customer_login_success:
            rfq_id = self.test_create_rfq()
            if rfq_id:
                self.test_file_upload(rfq_id)
            self.test_get_rfqs_customer()

        # Admin tests
        if admin_login_success:
            self.test_get_rfqs_admin()
            if rfq_id:
                self.test_add_quote(rfq_id)
                self.test_update_status(rfq_id)

        # Security tests
        self.test_unauthorized_access()

        # Print results
        print("\n" + "=" * 50)
        print(f"📊 Test Results: {self.tests_passed}/{self.tests_run} passed")
        print(f"Success Rate: {(self.tests_passed/self.tests_run)*100:.1f}%")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed!")
            return 0
        else:
            print("⚠️  Some tests failed. Check the details above.")
            return 1

def main():
    tester = ShiaanXAPITester()
    return tester.run_all_tests()

if __name__ == "__main__":
    sys.exit(main())