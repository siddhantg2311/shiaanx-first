import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, FileText, Clock, DollarSign, CheckCircle, XCircle, LogOut, User, Upload } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { useAuth } from '../App';
import axios from 'axios';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const CustomerDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [rfqs, setRfqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    quoted: 0,
    accepted: 0
  });

  useEffect(() => {
    fetchRFQs();
  }, []);

  const fetchRFQs = async () => {
    try {
      const response = await axios.get(`${API}/rfqs`);
      const rfqData = response.data;
      setRfqs(rfqData);
      
      // Calculate stats
      const newStats = {
        total: rfqData.length,
        pending: rfqData.filter(rfq => rfq.status === 'pending').length,
        quoted: rfqData.filter(rfq => rfq.status === 'quoted').length,
        accepted: rfqData.filter(rfq => rfq.status === 'accepted').length
      };
      setStats(newStats);
    } catch (error) {
      toast.error('Failed to fetch RFQs');
      console.error('Error fetching RFQs:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-4 h-4" />;
      case 'quoted':
        return <DollarSign className="w-4 h-4" />;
      case 'accepted':
        return <CheckCircle className="w-4 h-4" />;
      case 'rejected':
        return <XCircle className="w-4 h-4" />;
      default:
        return <FileText className="w-4 h-4" />;
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'pending':
        return 'status-pending';
      case 'quoted':
        return 'status-quoted';
      case 'accepted':
        return 'status-accepted';
      case 'rejected':
        return 'status-rejected';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold font-space-grotesk text-gray-900">
                ShiaanX
              </h1>
              <span className="ml-4 px-3 py-1 bg-blue-100 text-blue-800 text-sm font-medium rounded-full">
                Customer Portal
              </span>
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
                data-testid="logout-btn"
              >
                <LogOut className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome back, {user?.full_name}!
          </h2>
          <p className="text-gray-600">
            Manage your manufacturing projects and track RFQ progress
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-white shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total RFQs</p>
                  <p className="text-2xl font-bold text-gray-900" data-testid="total-rfqs">{stats.total}</p>
                </div>
                <FileText className="w-8 h-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-white shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Pending</p>
                  <p className="text-2xl font-bold text-yellow-600" data-testid="pending-rfqs">{stats.pending}</p>
                </div>
                <Clock className="w-8 h-8 text-yellow-600" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-white shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Quoted</p>
                  <p className="text-2xl font-bold text-blue-600" data-testid="quoted-rfqs">{stats.quoted}</p>
                </div>
                <DollarSign className="w-8 h-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-white shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Accepted</p>
                  <p className="text-2xl font-bold text-green-600" data-testid="accepted-rfqs">{stats.accepted}</p>
                </div>
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Actions */}
        <div className="flex justify-between items-center mb-8">
          <h3 className="text-xl font-semibold text-gray-900">Your RFQs</h3>
          <Link to="/rfq/new">
            <Button 
              className="bg-blue-600 hover:bg-blue-700 text-white btn-hover"
              data-testid="new-rfq-btn"
            >
              <Plus className="w-5 h-5 mr-2" />
              Create New RFQ
            </Button>
          </Link>
        </div>

        {/* RFQ List */}
        {rfqs.length === 0 ? (
          <Card className="bg-white shadow-sm">
            <CardContent className="p-12 text-center">
              <Upload className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No RFQs yet</h3>
              <p className="text-gray-600 mb-6">
                Start your first manufacturing project by creating an RFQ
              </p>
              <div className="space-y-3">
                <Link to="/rfq/new">
                  <Button 
                    className="bg-blue-600 hover:bg-blue-700 text-white btn-hover"
                    data-testid="first-rfq-btn"
                  >
                    <Plus className="w-5 h-5 mr-2" />
                    Create Your First RFQ
                  </Button>
                </Link>
                <Link to="/rfq/simple">
                  <Button 
                    variant="outline"
                    className="w-full border-gray-300 text-gray-700 hover:bg-gray-50"
                    data-testid="simple-rfq-btn"
                  >
                    Quick RFQ (Simple Form)
                  </Button>
                </Link>
                <Button 
                  variant="ghost"
                  className="w-full text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                  onClick={() => window.open('/manufacturing-guide', '_blank')}
                >
                  Learn How to Create a Quote
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {rfqs.map((rfq, index) => (
              <Card key={rfq.id} className="bg-white shadow-sm hover:shadow-md transition-shadow card-hover" data-testid={`rfq-card-${index}`}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h4 className="text-lg font-semibold text-gray-900">
                          {rfq.project_name}
                        </h4>
                        <Badge className={`${getStatusBadgeClass(rfq.status)} px-3 py-1`}>
                          <div className="flex items-center space-x-1">
                            {getStatusIcon(rfq.status)}
                            <span className="capitalize">{rfq.status}</span>
                          </div>
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm text-gray-600">
                        <div>
                          <span className="font-medium">Process:</span>
                          <span className="ml-1 capitalize">{rfq.manufacturing_process.replace('_', ' ')}</span>
                        </div>
                        <div>
                          <span className="font-medium">Material:</span>
                          <span className="ml-1">{rfq.material}</span>
                        </div>
                        <div>
                          <span className="font-medium">Quantity:</span>
                          <span className="ml-1">{rfq.quantity}</span>
                        </div>
                        <div>
                          <span className="font-medium">Delivery:</span>
                          <span className="ml-1">{formatDate(rfq.delivery_date)}</span>
                        </div>
                      </div>
                      
                      {rfq.quote_amount && (
                        <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-blue-900">Quote Amount:</span>
                            <span className="text-lg font-bold text-blue-600">${rfq.quote_amount}</span>
                          </div>
                          {rfq.quote_notes && (
                            <p className="text-sm text-blue-700 mt-1">{rfq.quote_notes}</p>
                          )}
                        </div>
                      )}
                    </div>
                    
                    <div className="text-right">
                      <p className="text-sm text-gray-500">
                        Created: {formatDate(rfq.created_at)}
                      </p>
                      {rfq.files && rfq.files.length > 0 && (
                        <p className="text-sm text-gray-500 mt-1">
                          {rfq.files.length} file(s) uploaded
                        </p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomerDashboard;