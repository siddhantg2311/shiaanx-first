import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Clock, DollarSign, CheckCircle, XCircle, LogOut, User, Edit, Save, X } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { useAuth } from '../App';
import axios from 'axios';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [rfqs, setRfqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingRfq, setEditingRfq] = useState(null);
  const [quoteData, setQuoteData] = useState({ quote_amount: '', quote_notes: '' });
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    quoted: 0,
    accepted: 0,
    rejected: 0
  });

  useEffect(() => {
    if (user?.role !== 'admin') {
      navigate('/dashboard');
      return;
    }
    fetchRFQs();
  }, [user, navigate]);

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
        accepted: rfqData.filter(rfq => rfq.status === 'accepted').length,
        rejected: rfqData.filter(rfq => rfq.status === 'rejected').length
      };
      setStats(newStats);
    } catch (error) {
      toast.error('Failed to fetch RFQs');
      console.error('Error fetching RFQs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddQuote = async (rfqId) => {
    try {
      await axios.put(`${API}/admin/rfqs/${rfqId}/quote`, {
        quote_amount: parseFloat(quoteData.quote_amount),
        quote_notes: quoteData.quote_notes
      });
      
      toast.success('Quote added successfully');
      setEditingRfq(null);
      setQuoteData({ quote_amount: '', quote_notes: '' });
      fetchRFQs();
    } catch (error) {
      toast.error('Failed to add quote');
      console.error('Error adding quote:', error);
    }
  };

  const handleUpdateStatus = async (rfqId, newStatus) => {
    try {
      await axios.put(`${API}/admin/rfqs/${rfqId}/status`, {
        status: newStatus
      });
      
      toast.success('Status updated successfully');
      fetchRFQs();
    } catch (error) {
      toast.error('Failed to update status');
      console.error('Error updating status:', error);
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
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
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
              <span className="ml-4 px-3 py-1 bg-red-100 text-red-800 text-sm font-medium rounded-full">
                Admin Portal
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
                data-testid="admin-logout-btn"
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
            Admin Dashboard
          </h2>
          <p className="text-gray-600">
            Manage all customer RFQs and process quotes
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
          <Card className="bg-white shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total RFQs</p>
                  <p className="text-2xl font-bold text-gray-900" data-testid="admin-total-rfqs">{stats.total}</p>
                </div>
                <FileText className="w-8 h-8 text-gray-600" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-white shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Pending</p>
                  <p className="text-2xl font-bold text-yellow-600" data-testid="admin-pending-rfqs">{stats.pending}</p>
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
                  <p className="text-2xl font-bold text-blue-600" data-testid="admin-quoted-rfqs">{stats.quoted}</p>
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
                  <p className="text-2xl font-bold text-green-600" data-testid="admin-accepted-rfqs">{stats.accepted}</p>
                </div>
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-white shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Rejected</p>
                  <p className="text-2xl font-bold text-red-600" data-testid="admin-rejected-rfqs">{stats.rejected}</p>
                </div>
                <XCircle className="w-8 h-8 text-red-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* RFQ List */}
        <div className="mb-6">
          <h3 className="text-xl font-semibold text-gray-900">All RFQs</h3>
        </div>

        {rfqs.length === 0 ? (
          <Card className="bg-white shadow-sm">
            <CardContent className="p-12 text-center">
              <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No RFQs yet</h3>
              <p className="text-gray-600">
                RFQs submitted by customers will appear here
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {rfqs.map((rfq, index) => (
              <Card key={rfq.id} className="bg-white shadow-sm hover:shadow-md transition-shadow" data-testid={`admin-rfq-card-${index}`}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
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
                      
                      <div className="text-sm text-gray-600 mb-3">
                        <strong>Customer:</strong> {rfq.customer_id}
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm text-gray-600 mb-3">
                        <div>
                          <span className="font-medium">Process:</span>
                          <span className="ml-1 capitalize">{rfq.manufacturing_process.replace('_', ' ')}</span>
                        </div>
                        <div>
                          <span className="font-medium">Material:</span>
                          <span className="ml-1">{rfq.material}</span>
                        </div>
                        <div>
                          <span className="font-medium">Surface Finish:</span>
                          <span className="ml-1">{rfq.surface_finish}</span>
                        </div>
                        <div>
                          <span className="font-medium">Quantity:</span>
                          <span className="ml-1">{rfq.quantity}</span>
                        </div>
                      </div>
                      
                      <div className="text-sm text-gray-600 mb-3">
                        <span className="font-medium">Description:</span>
                        <span className="ml-1">{rfq.description}</span>
                      </div>
                      
                      <div className="text-sm text-gray-600">
                        <span className="font-medium">Delivery Date:</span>
                        <span className="ml-1">{formatDate(rfq.delivery_date)}</span>
                      </div>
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
                  
                  {rfq.quote_amount && (
                    <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-blue-900">Current Quote:</span>
                        <span className="text-lg font-bold text-blue-600">${rfq.quote_amount}</span>
                      </div>
                      {rfq.quote_notes && (
                        <p className="text-sm text-blue-700 mt-1">{rfq.quote_notes}</p>
                      )}
                    </div>
                  )}
                  
                  <div className="flex items-center space-x-3">
                    {rfq.status === 'pending' && (
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button 
                            size="sm" 
                            className="bg-blue-600 hover:bg-blue-700 text-white"
                            data-testid={`add-quote-btn-${index}`}
                          >
                            <Edit className="w-4 h-4 mr-2" />
                            Add Quote
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-md">
                          <DialogHeader>
                            <DialogTitle>Add Quote for {rfq.project_name}</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                Quote Amount ($)
                              </label>
                              <Input
                                type="number"
                                step="0.01"
                                value={quoteData.quote_amount}
                                onChange={(e) => setQuoteData({...quoteData, quote_amount: e.target.value})}
                                placeholder="Enter quote amount"
                                data-testid="quote-amount-input"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                Quote Notes (Optional)
                              </label>
                              <Textarea
                                value={quoteData.quote_notes}
                                onChange={(e) => setQuoteData({...quoteData, quote_notes: e.target.value})}
                                placeholder="Additional notes about the quote"
                                rows={3}
                                data-testid="quote-notes-input"
                              />
                            </div>
                            <Button 
                              onClick={() => handleAddQuote(rfq.id)}
                              className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                              data-testid="submit-quote-btn"
                            >
                              Submit Quote
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>
                    )}
                    
                    {rfq.status === 'quoted' && (
                      <>
                        <Button 
                          size="sm" 
                          onClick={() => handleUpdateStatus(rfq.id, 'accepted')}
                          className="bg-green-600 hover:bg-green-700 text-white"
                          data-testid={`accept-btn-${index}`}
                        >
                          Mark Accepted
                        </Button>
                        <Button 
                          size="sm" 
                          onClick={() => handleUpdateStatus(rfq.id, 'rejected')}
                          className="bg-red-600 hover:bg-red-700 text-white"
                          data-testid={`reject-btn-${index}`}
                        >
                          Mark Rejected
                        </Button>
                      </>
                    )}
                    
                    <Select onValueChange={(value) => handleUpdateStatus(rfq.id, value)}>
                      <SelectTrigger className="w-32">
                        <SelectValue placeholder="Status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="quoted">Quoted</SelectItem>
                        <SelectItem value="accepted">Accepted</SelectItem>
                        <SelectItem value="rejected">Rejected</SelectItem>
                      </SelectContent>
                    </Select>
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

export default AdminDashboard;