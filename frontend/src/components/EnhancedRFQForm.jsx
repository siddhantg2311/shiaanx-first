import React, { useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Upload, X, FileText, User, LogOut, Settings, Zap, Lightbulb } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { useAuth } from '../App';
import axios from 'axios';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const EnhancedRFQForm = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [files, setFiles] = useState([]);
  const [dragActive, setDragActive] = useState(false);
  const [estimatedPrice, setEstimatedPrice] = useState(null);
  const [formData, setFormData] = useState({
    project_name: '',
    description: '',
    material: '',
    surface_finish: '',
    quantity: 1,
    delivery_date: '',
    manufacturing_process: '',
    classification: '', // prototype or commercial
    delivery_region: 'north_america', // north_america or overseas
    delivery_speed: 'standard', // fastest, standard, cost_effective
    threading_requirements: '',
    tolerance_grade: 'standard'
  });
  const [errors, setErrors] = useState({});

  const materials = [
    { value: 'aluminum_6061', label: '6061 Aluminum (T6 / T651 / T6511)', category: 'Metal' },
    { value: 'aluminum_7075', label: '7075 Aluminum (T6)', category: 'Metal' },
    { value: 'stainless_304', label: 'Stainless Steel 304', category: 'Metal' },
    { value: 'stainless_316', label: 'Stainless Steel 316', category: 'Metal' },
    { value: 'carbon_steel', label: 'Carbon Steel', category: 'Metal' },
    { value: 'brass', label: 'Brass', category: 'Metal' },
    { value: 'copper', label: 'Copper', category: 'Metal' },
    { value: 'titanium', label: 'Titanium Grade 2', category: 'Metal' },
    { value: 'pla', label: 'PLA', category: 'Polymer' },
    { value: 'abs', label: 'ABS', category: 'Polymer' },
    { value: 'petg', label: 'PETG', category: 'Polymer' },
    { value: 'nylon', label: 'Nylon PA12', category: 'Polymer' },
    { value: 'polycarbonate', label: 'Polycarbonate', category: 'Polymer' }
  ];

  const surfaceFinishes = [
    { value: 'as_machined', label: 'As Machined - ISO Grade N7: Ra 1.6µm / 63µin', category: 'Standard' },
    { value: 'anodized_clear', label: 'Anodized (Clear)', category: 'Anodizing' },
    { value: 'anodized_black', label: 'Anodized (Black)', category: 'Anodizing' },
    { value: 'anodized_blue', label: 'Anodized (Blue)', category: 'Anodizing' },
    { value: 'powder_coated', label: 'Powder Coated', category: 'Coating' },
    { value: 'painted', label: 'Painted', category: 'Coating' },
    { value: 'polished', label: 'Polished', category: 'Mechanical' },
    { value: 'sandblasted', label: 'Sandblasted', category: 'Mechanical' },
    { value: 'chrome_plated', label: 'Chrome Plated', category: 'Plating' },
    { value: 'zinc_plated', label: 'Zinc Plated', category: 'Plating' }
  ];

  const allowedExtensions = ['.step', '.stp', '.dwg', '.iges', '.stl', '.pdf', '.doc', '.docx', '.txt'];

  const steps = [
    { id: 1, title: 'Project Details', description: 'Basic project information' },
    { id: 2, title: 'Classification', description: 'Prototype or commercial use' },
    { id: 3, title: 'Configuration', description: 'Process, material & specifications' },
    { id: 4, title: 'Files & Delivery', description: 'Upload files and delivery options' },
    { id: 5, title: 'Review & Submit', description: 'Final review and submission' }
  ];

  // Price estimation based on configuration
  const calculateEstimatedPrice = useCallback((data) => {
    let basePrice = 50; // Base price
    
    // Material multiplier
    const materialMultipliers = {
      'aluminum_6061': 1.0,
      'aluminum_7075': 1.3,
      'stainless_304': 1.5,
      'stainless_316': 1.7,
      'titanium': 3.0,
      'pla': 0.3,
      'abs': 0.4,
      'nylon': 0.8
    };
    
    // Process multiplier
    const processMultipliers = {
      'cnc_machining': 1.0,
      '3d_printing': 0.4
    };
    
    // Surface finish multiplier
    const finishMultipliers = {
      'as_machined': 1.0,
      'anodized_clear': 1.2,
      'anodized_black': 1.3,
      'powder_coated': 1.4,
      'chrome_plated': 2.0
    };
    
    // Delivery speed multiplier
    const speedMultipliers = {
      'fastest': 1.5,
      'standard': 1.0,
      'cost_effective': 0.8
    };
    
    const materialMult = materialMultipliers[data.material] || 1.0;
    const processMult = processMultipliers[data.manufacturing_process] || 1.0;
    const finishMult = finishMultipliers[data.surface_finish] || 1.0;
    const speedMult = speedMultipliers[data.delivery_speed] || 1.0;
    
    const unitPrice = basePrice * materialMult * processMult * finishMult * speedMult;
    const totalPrice = unitPrice * (data.quantity || 1);
    
    return {
      unitPrice: unitPrice.toFixed(2),
      totalPrice: totalPrice.toFixed(2)
    };
  }, []);

  // Update price when relevant fields change
  React.useEffect(() => {
    if (formData.material && formData.manufacturing_process && formData.surface_finish && formData.quantity) {
      const pricing = calculateEstimatedPrice(formData);
      setEstimatedPrice(pricing);
    }
  }, [formData.material, formData.manufacturing_process, formData.surface_finish, formData.quantity, formData.delivery_speed, calculateEstimatedPrice]);

  const validateStep = (step) => {
    const newErrors = {};

    switch (step) {
      case 1:
        if (!formData.project_name.trim()) newErrors.project_name = 'Project name is required';
        if (!formData.description.trim()) newErrors.description = 'Description is required';
        break;
      case 2:
        if (!formData.classification) newErrors.classification = 'Classification is required';
        break;
      case 3:
        if (!formData.manufacturing_process) newErrors.manufacturing_process = 'Manufacturing process is required';
        if (!formData.material) newErrors.material = 'Material selection is required';
        if (!formData.surface_finish) newErrors.surface_finish = 'Surface finish is required';
        if (!formData.quantity || formData.quantity <= 0) newErrors.quantity = 'Valid quantity is required';
        break;
      case 4:
        if (!formData.delivery_date) newErrors.delivery_date = 'Delivery date is required';
        break;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, 5));
    } else {
      toast.error('Please fill in all required fields');
    }
  };

  const handlePrevious = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleFileSelect = (e) => {
    if (e.target.files) {
      handleFiles(e.target.files);
    }
  };

  const handleFiles = (fileList) => {
    const newFiles = Array.from(fileList).filter(file => {
      const extension = '.' + file.name.split('.').pop().toLowerCase();
      if (!allowedExtensions.includes(extension)) {
        toast.error(`File type ${extension} not supported. Allowed types: ${allowedExtensions.join(', ')}`);
        return false;
      }
      if (file.size > 10 * 1024 * 1024) {
        toast.error(`File ${file.name} is too large. Maximum size: 10MB`);
        return false;
      }
      return true;
    });

    setFiles(prevFiles => [...prevFiles, ...newFiles]);
  };

  const removeFile = (index) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!validateStep(4)) {
      toast.error('Please complete all required fields');
      return;
    }

    setLoading(true);

    try {
      // Create RFQ
      const rfqData = {
        ...formData,
        // Convert field names to match backend
        manufacturing_process: formData.manufacturing_process
      };
      
      const rfqResponse = await axios.post(`${API}/rfqs`, rfqData);
      const rfqId = rfqResponse.data.id;

      // Upload files if any
      if (files.length > 0) {
        const formDataFiles = new FormData();
        files.forEach(file => {
          formDataFiles.append('files', file);
        });

        await axios.post(`${API}/rfqs/${rfqId}/files`, formDataFiles, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        });
      }

      toast.success('RFQ submitted successfully! You will receive a quote within 24 hours.');
      navigate('/dashboard');
    } catch (error) {
      const message = error.response?.data?.detail || 'Failed to submit RFQ';
      toast.error(message);
      console.error('Error submitting RFQ:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const today = new Date().toISOString().split('T')[0];
  const maxDate = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link 
                to="/dashboard" 
                className="inline-flex items-center text-gray-600 hover:text-gray-900 transition-colors mr-6"
                data-testid="back-to-dashboard-link"
              >
                <ArrowLeft className="w-5 h-5 mr-2" />
                Back to Dashboard
              </Link>
              <h1 className="text-2xl font-bold font-space-grotesk text-gray-900">
                ShiaanX
              </h1>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center text-gray-700">
                <User className="w-5 h-5 mr-2" />
                <span className="font-medium">{user?.full_name}</span>
              </div>
              <Button 
                variant="ghost" 
                onClick={handleLogout}
                className="text-gray-600 hover:text-gray-900"
                data-testid="rfq-logout-btn"
              >
                <LogOut className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div className="flex flex-col items-center">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium ${
                    currentStep >= step.id 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-gray-200 text-gray-600'
                  }`}>
                    {step.id}
                  </div>
                  <div className="mt-2 text-center">
                    <p className="text-sm font-medium text-gray-900">{step.title}</p>
                    <p className="text-xs text-gray-500">{step.description}</p>
                  </div>
                </div>
                {index < steps.length - 1 && (
                  <div className={`w-24 h-1 mx-4 ${
                    currentStep > step.id ? 'bg-blue-600' : 'bg-gray-200'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Main Form */}
          <div className="lg:col-span-3">
            <Card className="bg-white shadow-sm">
              <CardHeader>
                <CardTitle className="text-xl font-semibold text-gray-900">
                  {steps[currentStep - 1].title}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Step 1: Project Details */}
                {currentStep === 1 && (
                  <div className="space-y-6" data-testid="step-project-details">
                    <div className="space-y-2">
                      <Label htmlFor="project_name" className="text-gray-700 font-medium">
                        Project Name *
                      </Label>
                      <Input
                        id="project_name"
                        type="text"
                        value={formData.project_name}
                        onChange={(e) => handleChange('project_name', e.target.value)}
                        placeholder="Enter your project name (e.g., Custom Aluminum Bracket)"
                        className="custom-input"
                        data-testid="project-name-input"
                      />
                      {errors.project_name && (
                        <p className="text-red-500 text-sm" data-testid="project-name-error">{errors.project_name}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="description" className="text-gray-700 font-medium">
                        Project Description *
                      </Label>
                      <Textarea
                        id="description"
                        value={formData.description}
                        onChange={(e) => handleChange('description', e.target.value)}
                        placeholder="Describe your project requirements, specifications, tolerances, and any special instructions..."
                        rows={5}
                        className="custom-input"
                        data-testid="description-input"
                      />
                      {errors.description && (
                        <p className="text-red-500 text-sm" data-testid="description-error">{errors.description}</p>
                      )}
                    </div>
                  </div>
                )}

                {/* Step 2: Classification */}
                {currentStep === 2 && (
                  <div className="space-y-6" data-testid="step-classification">
                    <div>
                      <h3 className="text-lg font-medium text-gray-900 mb-4">
                        Are these parts for prototype or commercial use?
                      </h3>
                      <p className="text-sm text-gray-600 mb-6">
                        This classification is required for us to determine accurate pricing and any import considerations.
                      </p>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Card 
                          className={`cursor-pointer border-2 transition-all hover:shadow-md ${
                            formData.classification === 'prototype' 
                              ? 'border-blue-500 bg-blue-50' 
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                          onClick={() => handleChange('classification', 'prototype')}
                          data-testid="classification-prototype"
                        >
                          <CardContent className="p-6">
                            <div className="flex items-start space-x-3">
                              <div className="flex-shrink-0">
                                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                                  <Settings className="w-6 h-6 text-green-600" />
                                </div>
                              </div>
                              <div className="flex-1">
                                <h4 className="text-lg font-semibold text-gray-900 mb-2">Prototype</h4>
                                <p className="text-sm text-gray-600">
                                  I will use exclusively for development, testing, product evaluation or quality control.
                                </p>
                              </div>
                            </div>
                          </CardContent>
                        </Card>

                        <Card 
                          className={`cursor-pointer border-2 transition-all hover:shadow-md ${
                            formData.classification === 'commercial' 
                              ? 'border-blue-500 bg-blue-50' 
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                          onClick={() => handleChange('classification', 'commercial')}
                          data-testid="classification-commercial"
                        >
                          <CardContent className="p-6">
                            <div className="flex items-start space-x-3">
                              <div className="flex-shrink-0">
                                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                                  <Zap className="w-6 h-6 text-blue-600" />
                                </div>
                              </div>
                              <div className="flex-1">
                                <h4 className="text-lg font-semibold text-gray-900 mb-2">Commercial</h4>
                                <p className="text-sm text-gray-600">
                                  I intend to incorporate these components into products that are sold for commercial use.
                                </p>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </div>
                      
                      {errors.classification && (
                        <p className="text-red-500 text-sm mt-4" data-testid="classification-error">{errors.classification}</p>
                      )}
                    </div>
                  </div>
                )}

                {/* Step 3: Configuration */}
                {currentStep === 3 && (
                  <Tabs defaultValue="process" className="w-full" data-testid="step-configuration">
                    <TabsList className="grid w-full grid-cols-3">
                      <TabsTrigger value="process">Process & Material</TabsTrigger>
                      <TabsTrigger value="finish">Surface Finish</TabsTrigger>
                      <TabsTrigger value="specs">Specifications</TabsTrigger>
                    </TabsList>
                    
                    <TabsContent value="process" className="space-y-6 mt-6">
                      <div className="space-y-2">
                        <Label className="text-gray-700 font-medium flex items-center">
                          Manufacturing Process *
                          <Button
                            variant="ghost"
                            size="sm"
                            className="ml-2 text-blue-600 hover:text-blue-700"
                            onClick={() => window.open('/manufacturing-guide', '_blank')}
                          >
                            <Lightbulb className="w-4 h-4 mr-1" />
                            Process Guide
                          </Button>
                        </Label>
                        <Select onValueChange={(value) => handleChange('manufacturing_process', value)}>
                          <SelectTrigger className="custom-input" data-testid="process-select">
                            <SelectValue placeholder="Select manufacturing process" />
                          </SelectTrigger>
                          <SelectContent className="z-50" data-testid="process-select-content">
                            <SelectItem value="cnc_machining" data-testid="process-cnc">
                              CNC Machining
                            </SelectItem>
                            <SelectItem value="3d_printing" data-testid="process-3d">
                              3D Printing
                            </SelectItem>
                          </SelectContent>
                        </Select>
                        {errors.manufacturing_process && (
                          <p className="text-red-500 text-sm">{errors.manufacturing_process}</p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label className="text-gray-700 font-medium flex items-center">
                          Material *
                          <Button
                            variant="ghost"
                            size="sm"
                            className="ml-2 text-blue-600 hover:text-blue-700"
                            onClick={() => toast.info('Material selection assistant coming soon!')}
                          >
                            <Lightbulb className="w-4 h-4 mr-1" />
                            Ask Materials.AI
                          </Button>
                        </Label>
                        <Select onValueChange={(value) => handleChange('material', value)}>
                          <SelectTrigger className="custom-input" data-testid="material-select">
                            <SelectValue placeholder="Select material" />
                          </SelectTrigger>
                          <SelectContent className="z-50">
                            {['Metal', 'Polymer'].map(category => (
                              <div key={category}>
                                <div className="px-2 py-1 text-xs font-semibold text-gray-500 bg-gray-50">
                                  {category}
                                </div>
                                {materials.filter(m => m.category === category).map(material => (
                                  <SelectItem key={material.value} value={material.value}>
                                    {material.label}
                                  </SelectItem>
                                ))}
                              </div>
                            ))}
                          </SelectContent>
                        </Select>
                        {errors.material && (
                          <p className="text-red-500 text-sm">{errors.material}</p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="quantity" className="text-gray-700 font-medium">
                          Quantity *
                        </Label>
                        <Input
                          id="quantity"
                          type="number"
                          min="1"
                          max="10000"
                          value={formData.quantity}
                          onChange={(e) => handleChange('quantity', parseInt(e.target.value) || 1)}
                          className="custom-input"
                          data-testid="quantity-input"
                        />
                        {errors.quantity && (
                          <p className="text-red-500 text-sm">{errors.quantity}</p>
                        )}
                      </div>
                    </TabsContent>

                    <TabsContent value="finish" className="space-y-6 mt-6">
                      <div className="space-y-2">
                        <Label className="text-gray-700 font-medium">
                          Surface Finish *
                        </Label>
                        <Select onValueChange={(value) => handleChange('surface_finish', value)}>
                          <SelectTrigger className="custom-input" data-testid="surface-finish-select">
                            <SelectValue placeholder="Select surface finish" />
                          </SelectTrigger>
                          <SelectContent className="z-50">
                            {['Standard', 'Anodizing', 'Coating', 'Mechanical', 'Plating'].map(category => (
                              <div key={category}>
                                <div className="px-2 py-1 text-xs font-semibold text-gray-500 bg-gray-50">
                                  {category}
                                </div>
                                {surfaceFinishes.filter(f => f.category === category).map(finish => (
                                  <SelectItem key={finish.value} value={finish.value}>
                                    {finish.label}
                                  </SelectItem>
                                ))}
                              </div>
                            ))}
                          </SelectContent>
                        </Select>
                        {errors.surface_finish && (
                          <p className="text-red-500 text-sm">{errors.surface_finish}</p>
                        )}
                      </div>
                    </TabsContent>

                    <TabsContent value="specs" className="space-y-6 mt-6">
                      <div className="space-y-2">
                        <Label className="text-gray-700 font-medium">
                          Tolerance Grade
                        </Label>
                        <Select 
                          value={formData.tolerance_grade}
                          onValueChange={(value) => handleChange('tolerance_grade', value)}
                        >
                          <SelectTrigger className="custom-input">
                            <SelectValue placeholder="Select tolerance grade" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="standard">Standard (±0.1mm)</SelectItem>
                            <SelectItem value="tight">Tight (±0.05mm)</SelectItem>
                            <SelectItem value="precise">Precise (±0.025mm)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label className="text-gray-700 font-medium">
                          Threading Requirements
                        </Label>
                        <Textarea
                          value={formData.threading_requirements}
                          onChange={(e) => handleChange('threading_requirements', e.target.value)}
                          placeholder="Specify any threading requirements (e.g., M6x1.0 threads, 1/4-20 UNC, etc.)"
                          rows={3}
                          className="custom-input"
                        />
                      </div>
                    </TabsContent>
                  </Tabs>
                )}

                {/* Step 4: Files & Delivery */}
                {currentStep === 4 && (
                  <div className="space-y-6" data-testid="step-files-delivery">
                    {/* File Upload */}
                    <div className="space-y-2">
                      <Label className="text-gray-700 font-medium">
                        Upload Design Files
                      </Label>
                      <p className="text-sm text-gray-500 mb-3">
                        Supported formats: CAD files (.step, .stp, .dwg, .iges, .stl) and documents (.pdf, .doc, .txt)
                      </p>
                      
                      <div 
                        className={`upload-area p-8 border-2 border-dashed rounded-lg text-center transition-colors ${
                          dragActive ? 'dragover' : 'border-gray-300 hover:border-gray-400'
                        }`}
                        onDragEnter={handleDrag}
                        onDragLeave={handleDrag}
                        onDragOver={handleDrag}
                        onDrop={handleDrop}
                        data-testid="file-upload-area"
                      >
                        <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-lg font-medium text-gray-600 mb-2">
                          Drop files here or click to select
                        </p>
                        <p className="text-sm text-gray-500 mb-4">
                          Maximum file size: 10MB each
                        </p>
                        <input
                          type="file"
                          multiple
                          accept=".step,.stp,.dwg,.iges,.stl,.pdf,.doc,.docx,.txt"
                          onChange={handleFileSelect}
                          className="hidden"
                          id="file-input"
                          data-testid="file-input"
                        />
                        <Button 
                          type="button"
                          variant="outline"
                          onClick={() => document.getElementById('file-input').click()}
                          data-testid="select-files-btn"
                        >
                          Select Files
                        </Button>
                      </div>

                      {files.length > 0 && (
                        <div className="mt-4 space-y-2">
                          <h4 className="font-medium text-gray-700">Selected Files:</h4>
                          {files.map((file, index) => (
                            <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                              <div className="flex items-center">
                                <FileText className="w-4 h-4 text-gray-500 mr-2" />
                                <span className="text-sm text-gray-700">{file.name}</span>
                                <span className="text-xs text-gray-500 ml-2">
                                  ({(file.size / 1024 / 1024).toFixed(1)} MB)
                                </span>
                              </div>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => removeFile(index)}
                                className="text-red-600 hover:text-red-700"
                              >
                                <X className="w-4 h-4" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Delivery Options */}
                    <div className="space-y-4">
                      <Label className="text-gray-700 font-medium">Delivery Options</Label>
                      
                      <div className="space-y-3">
                        <Label className="text-sm font-medium text-gray-600">Delivery Region</Label>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <Card 
                            className={`cursor-pointer border transition-all ${
                              formData.delivery_region === 'north_america' 
                                ? 'border-blue-500 bg-blue-50' 
                                : 'border-gray-200 hover:border-gray-300'
                            }`}
                            onClick={() => handleChange('delivery_region', 'north_america')}
                          >
                            <CardContent className="p-4">
                              <h4 className="font-medium text-gray-900">North America</h4>
                              <p className="text-sm text-gray-600">USA, Canada, Mexico</p>
                            </CardContent>
                          </Card>
                          
                          <Card 
                            className={`cursor-pointer border transition-all ${
                              formData.delivery_region === 'overseas' 
                                ? 'border-blue-500 bg-blue-50' 
                                : 'border-gray-200 hover:border-gray-300'
                            }`}
                            onClick={() => handleChange('delivery_region', 'overseas')}
                          >
                            <CardContent className="p-4">
                              <h4 className="font-medium text-gray-900">Overseas</h4>
                              <p className="text-sm text-gray-600">International shipping</p>
                            </CardContent>
                          </Card>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <Label className="text-sm font-medium text-gray-600">Delivery Speed</Label>
                        <div className="space-y-2">
                          {[
                            { value: 'fastest', label: 'Fastest', days: '5-7 days', extra: '+50% cost' },
                            { value: 'standard', label: 'Standard', days: '7-10 days', extra: 'Standard rate' },
                            { value: 'cost_effective', label: 'Cost-effective', days: '10-14 days', extra: '-20% shipping' }
                          ].map((option) => (
                            <Card 
                              key={option.value}
                              className={`cursor-pointer border transition-all ${
                                formData.delivery_speed === option.value 
                                  ? 'border-blue-500 bg-blue-50' 
                                  : 'border-gray-200 hover:border-gray-300'
                              }`}
                              onClick={() => handleChange('delivery_speed', option.value)}
                            >
                              <CardContent className="p-4">
                                <div className="flex justify-between items-center">
                                  <div>
                                    <h4 className="font-medium text-gray-900">{option.label}</h4>
                                    <p className="text-sm text-gray-600">{option.days}</p>
                                  </div>
                                  <Badge variant="secondary">{option.extra}</Badge>
                                </div>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Delivery Date */}
                    <div className="space-y-2">
                      <Label htmlFor="delivery_date" className="text-gray-700 font-medium">
                        Required Delivery Date *
                      </Label>
                      <Input
                        id="delivery_date"
                        type="date"
                        min={today}
                        max={maxDate}
                        value={formData.delivery_date}
                        onChange={(e) => handleChange('delivery_date', e.target.value)}
                        className="custom-input"
                        data-testid="delivery-date-input"
                      />
                      {errors.delivery_date && (
                        <p className="text-red-500 text-sm">{errors.delivery_date}</p>
                      )}
                    </div>
                  </div>
                )}

                {/* Step 5: Review & Submit */}
                {currentStep === 5 && (
                  <div className="space-y-6" data-testid="step-review">
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                      <h3 className="text-lg font-semibold text-blue-900 mb-4">Review Your RFQ</h3>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                        <div>
                          <h4 className="font-medium text-gray-900 mb-2">Project Details</h4>
                          <p><span className="text-gray-600">Name:</span> {formData.project_name}</p>
                          <p><span className="text-gray-600">Classification:</span> {formData.classification}</p>
                          <p><span className="text-gray-600">Process:</span> {formData.manufacturing_process?.replace('_', ' ')}</p>
                          <p><span className="text-gray-600">Material:</span> {materials.find(m => m.value === formData.material)?.label}</p>
                        </div>
                        
                        <div>
                          <h4 className="font-medium text-gray-900 mb-2">Specifications</h4>
                          <p><span className="text-gray-600">Surface Finish:</span> {surfaceFinishes.find(f => f.value === formData.surface_finish)?.label}</p>
                          <p><span className="text-gray-600">Quantity:</span> {formData.quantity}</p>
                          <p><span className="text-gray-600">Delivery:</span> {formData.delivery_date}</p>
                          <p><span className="text-gray-600">Files:</span> {files.length} uploaded</p>
                        </div>
                      </div>
                      
                      {estimatedPrice && (
                        <div className="mt-4 pt-4 border-t border-blue-200">
                          <div className="flex justify-between items-center">
                            <span className="font-medium text-gray-900">Estimated Total:</span>
                            <span className="text-lg font-bold text-blue-600">${estimatedPrice.totalPrice}</span>
                          </div>
                          <p className="text-xs text-gray-500 mt-1">*Final quote may vary based on detailed specifications</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Navigation Buttons */}
                <div className="flex justify-between pt-6 border-t border-gray-200">
                  <Button
                    variant="outline"
                    onClick={handlePrevious}
                    disabled={currentStep === 1}
                    data-testid="previous-btn"
                  >
                    Previous
                  </Button>
                  
                  {currentStep < 5 ? (
                    <Button
                      onClick={handleNext}
                      className="bg-blue-600 hover:bg-blue-700 text-white"
                      data-testid="next-btn"
                    >
                      Next Step
                    </Button>
                  ) : (
                    <Button
                      onClick={handleSubmit}
                      disabled={loading}
                      className="bg-blue-600 hover:bg-blue-700 text-white btn-hover"
                      data-testid="submit-rfq-btn"
                    >
                      {loading ? (
                        <div className="flex items-center">
                          <div className="spinner mr-2"></div>
                          Submitting...
                        </div>
                      ) : (
                        'Submit RFQ'
                      )}
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Summary Panel */}
          <div className="lg:col-span-1">
            <Card className="bg-white shadow-sm sticky top-4">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-gray-900">Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-sm space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Progress:</span>
                    <Badge variant="outline">{currentStep}/5 Steps</Badge>
                  </div>
                  
                  {formData.project_name && (
                    <div>
                      <span className="text-gray-600">Project:</span>
                      <p className="text-gray-900 font-medium">{formData.project_name}</p>
                    </div>
                  )}
                  
                  {formData.classification && (
                    <div>
                      <span className="text-gray-600">Type:</span>
                      <p className="text-gray-900 capitalize">{formData.classification}</p>
                    </div>
                  )}
                  
                  {formData.manufacturing_process && (
                    <div>
                      <span className="text-gray-600">Process:</span>
                      <p className="text-gray-900 capitalize">{formData.manufacturing_process.replace('_', ' ')}</p>
                    </div>
                  )}
                  
                  {formData.material && (
                    <div>
                      <span className="text-gray-600">Material:</span>
                      <p className="text-gray-900">{materials.find(m => m.value === formData.material)?.label}</p>
                    </div>
                  )}
                  
                  {formData.quantity > 0 && (
                    <div>
                      <span className="text-gray-600">Quantity:</span>
                      <p className="text-gray-900">{formData.quantity}</p>
                    </div>
                  )}
                  
                  {files.length > 0 && (
                    <div>
                      <span className="text-gray-600">Files:</span>
                      <p className="text-gray-900">{files.length} uploaded</p>
                    </div>
                  )}
                </div>

                {estimatedPrice && (
                  <div className="pt-4 border-t border-gray-200">
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Unit Price:</span>
                        <span className="text-gray-900">${estimatedPrice.unitPrice}</span>
                      </div>
                      <div className="flex justify-between font-medium">
                        <span className="text-gray-900">Estimated Total:</span>
                        <span className="text-blue-600">${estimatedPrice.totalPrice}</span>
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                      *Preliminary estimate. Final quote will be provided within 24 hours.
                    </p>
                  </div>
                )}

                <div className="pt-4 border-t border-gray-200">
                  <div className="bg-blue-50 p-3 rounded-lg">
                    <p className="text-sm text-blue-800">
                      <span className="font-medium">💡 Need help?</span><br />
                      Our manufacturing experts are available to assist with material selection and design optimization.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnhancedRFQForm;