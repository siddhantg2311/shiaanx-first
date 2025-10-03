import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Upload, X, FileText, User, LogOut } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { useAuth } from '../App';
import axios from 'axios';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const RFQForm = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [files, setFiles] = useState([]);
  const [dragActive, setDragActive] = useState(false);
  const [formData, setFormData] = useState({
    project_name: '',
    description: '',
    material: '',
    surface_finish: '',
    quantity: '',
    delivery_date: '',
    manufacturing_process: ''
  });
  const [errors, setErrors] = useState({});

  const materials = [
    'Aluminum 6061', 'Aluminum 7075', 'Stainless Steel 304', 'Stainless Steel 316',
    'Carbon Steel', 'Brass', 'Copper', 'Titanium', 'PLA', 'ABS', 'PETG', 'Nylon',
    'Polycarbonate', 'Other'
  ];

  const surfaceFinishes = [
    'As Machined', 'Anodized', 'Powder Coated', 'Painted', 'Polished',
    'Sandblasted', 'Chrome Plated', 'Zinc Plated', 'Other'
  ];

  const allowedExtensions = ['.step', '.dwg', '.iges', '.stl', '.pdf', '.doc', '.docx', '.txt'];

  const validateForm = () => {
    const newErrors = {};

    if (!formData.project_name.trim()) {
      newErrors.project_name = 'Project name is required';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    }

    if (!formData.material) {
      newErrors.material = 'Material selection is required';
    }

    if (!formData.surface_finish) {
      newErrors.surface_finish = 'Surface finish selection is required';
    }

    if (!formData.quantity || formData.quantity <= 0) {
      newErrors.quantity = 'Valid quantity is required';
    }

    if (!formData.delivery_date) {
      newErrors.delivery_date = 'Delivery date is required';
    }

    if (!formData.manufacturing_process) {
      newErrors.manufacturing_process = 'Manufacturing process is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (name, value) => {
    setFormData({
      ...formData,
      [name]: value
    });
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: ''
      });
    }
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
      if (file.size > 10 * 1024 * 1024) { // 10MB limit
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Please fill in all required fields');
      return;
    }

    setLoading(true);

    try {
      // Create RFQ
      const rfqResponse = await axios.post(`${API}/rfqs`, formData);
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

      toast.success('RFQ submitted successfully!');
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

  // Get minimum date (today)
  const today = new Date().toISOString().split('T')[0];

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

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Create New RFQ
          </h2>
          <p className="text-gray-600">
            Submit your project details to get an accurate manufacturing quote
          </p>
        </div>

        <Card className="bg-white shadow-sm">
          <CardHeader>
            <CardTitle className="text-xl font-semibold text-gray-900">
              Project Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6" data-testid="rfq-form">
              {/* Project Name */}
              <div className="space-y-2">
                <Label htmlFor="project_name" className="text-gray-700 font-medium">
                  Project Name *
                </Label>
                <Input
                  id="project_name"
                  type="text"
                  value={formData.project_name}
                  onChange={(e) => handleChange('project_name', e.target.value)}
                  placeholder="Enter your project name"
                  className="custom-input"
                  data-testid="project-name-input"
                />
                {errors.project_name && (
                  <p className="text-red-500 text-sm" data-testid="project-name-error">{errors.project_name}</p>
                )}
              </div>

              {/* Manufacturing Process */}
              <div className="space-y-2">
                <Label htmlFor="manufacturing_process" className="text-gray-700 font-medium">
                  Manufacturing Process *
                </Label>
                <Select onValueChange={(value) => handleChange('manufacturing_process', value)}>
                  <SelectTrigger className="custom-input" data-testid="process-select">
                    <SelectValue placeholder="Select manufacturing process" />
                  </SelectTrigger>
                  <SelectContent className="z-50" data-testid="process-select-content">
                    <SelectItem value="cnc_machining" data-testid="process-cnc">CNC Machining</SelectItem>
                    <SelectItem value="3d_printing" data-testid="process-3d">3D Printing</SelectItem>
                  </SelectContent>
                </Select>
                {errors.manufacturing_process && (
                  <p className="text-red-500 text-sm" data-testid="process-error">{errors.manufacturing_process}</p>
                )}
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description" className="text-gray-700 font-medium">
                  Project Description *
                </Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleChange('description', e.target.value)}
                  placeholder="Describe your project requirements, specifications, and any special instructions"
                  rows={4}
                  className="custom-input"
                  data-testid="description-input"
                />
                {errors.description && (
                  <p className="text-red-500 text-sm" data-testid="description-error">{errors.description}</p>
                )}
              </div>

              {/* Material and Surface Finish */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="material" className="text-gray-700 font-medium">
                    Material *
                  </Label>
                  <Select onValueChange={(value) => handleChange('material', value)}>
                    <SelectTrigger className="custom-input" data-testid="material-select">
                      <SelectValue placeholder="Select material" />
                    </SelectTrigger>
                    <SelectContent className="z-50" data-testid="material-select-content">
                      {materials.map((material) => (
                        <SelectItem key={material} value={material} data-testid={`material-${material.toLowerCase().replace(/\s+/g, '-')}`}>
                          {material}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.material && (
                    <p className="text-red-500 text-sm" data-testid="material-error">{errors.material}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="surface_finish" className="text-gray-700 font-medium">
                    Surface Finish *
                  </Label>
                  <Select onValueChange={(value) => handleChange('surface_finish', value)}>
                    <SelectTrigger className="custom-input" data-testid="surface-finish-select">
                      <SelectValue placeholder="Select surface finish" />
                    </SelectTrigger>
                    <SelectContent className="z-50" data-testid="surface-finish-select-content">
                      {surfaceFinishes.map((finish) => (
                        <SelectItem key={finish} value={finish} data-testid={`surface-${finish.toLowerCase().replace(/\s+/g, '-')}`}>
                          {finish}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.surface_finish && (
                    <p className="text-red-500 text-sm" data-testid="surface-finish-error">{errors.surface_finish}</p>
                  )}
                </div>
              </div>

              {/* Quantity and Delivery Date */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="quantity" className="text-gray-700 font-medium">
                    Quantity *
                  </Label>
                  <Input
                    id="quantity"
                    type="number"
                    min="1"
                    value={formData.quantity}
                    onChange={(e) => handleChange('quantity', e.target.value)}
                    placeholder="Enter quantity"
                    className="custom-input"
                    data-testid="quantity-input"
                  />
                  {errors.quantity && (
                    <p className="text-red-500 text-sm" data-testid="quantity-error">{errors.quantity}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="delivery_date" className="text-gray-700 font-medium">
                    Delivery Date *
                  </Label>
                  <Input
                    id="delivery_date"
                    type="date"
                    min={today}
                    value={formData.delivery_date}
                    onChange={(e) => handleChange('delivery_date', e.target.value)}
                    className="custom-input"
                    data-testid="delivery-date-input"
                  />
                  {errors.delivery_date && (
                    <p className="text-red-500 text-sm" data-testid="delivery-date-error">{errors.delivery_date}</p>
                  )}
                </div>
              </div>

              {/* File Upload */}
              <div className="space-y-2">
                <Label className="text-gray-700 font-medium">
                  Upload Files (Optional)
                </Label>
                <p className="text-sm text-gray-500 mb-3">
                  Supported formats: CAD files (.step, .dwg, .iges, .stl) and documents (.pdf, .doc, .txt)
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
                    accept=".step,.dwg,.iges,.stl,.pdf,.doc,.docx,.txt"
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

                {/* File List */}
                {files.length > 0 && (
                  <div className="mt-4 space-y-2">
                    <h4 className="font-medium text-gray-700">Selected Files:</h4>
                    {files.map((file, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg" data-testid={`selected-file-${index}`}>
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
                          data-testid={`remove-file-${index}`}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Submit Button */}
              <div className="pt-6">
                <Button 
                  type="submit" 
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white btn-hover py-3 text-lg font-semibold"
                  disabled={loading}
                  data-testid="submit-rfq-btn"
                >
                  {loading ? (
                    <div className="flex items-center justify-center">
                      <div className="spinner mr-2"></div>
                      Submitting RFQ...
                    </div>
                  ) : (
                    'Submit RFQ'
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default RFQForm;