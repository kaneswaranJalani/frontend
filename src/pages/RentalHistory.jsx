import axios from 'axios';
import React, { useState, useEffect } from 'react';
import { 
  FiUser, FiMail, FiPhone, FiHome, FiShield, FiEdit, 
  FiClock, FiCheckCircle, FiXCircle, FiFilter, 
  FiChevronDown, FiArrowLeft, FiDollarSign, FiSave, FiTrash2
} from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

const InfoRow = ({ label, value }) => (
  <div className="flex justify-between py-2">
    <span className="text-gray-500">{label}</span>
    <span className="font-medium text-gray-900">{value || 'N/A'}</span>
  </div>
);

const UserDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('profile');
  const [rentals, setRentals] = useState([]);
  const [filteredRentals, setFilteredRentals] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Get user data from localStorage
  const storedUser = JSON.parse(localStorage.getItem('user')) || {};
  
  const [user, setUser] = useState({
    id: storedUser._id || storedUser.id || '',
    name: storedUser.name || '',
    email: storedUser.email || '',
    primaryPhone: storedUser.primaryPhone || '',
    address: storedUser.address || '',
    idProof: storedUser.idProof || '',
    joinDate: storedUser.createdAt || '',
    membership: storedUser.membership || 'Standard'
  });

  const [formData, setFormData] = useState({ ...user });

  const fetchRentals = async () => {
    try {
      const storedUser = JSON.parse(localStorage.getItem('user'));
      const userId = storedUser?._id || storedUser?.id;
  
      if (!userId) {
        console.error('No user ID found in localStorage');
        toast.error('Please login again');
        navigate('/login');
        return;
      }

      const response = await axios.get(`http://localhost:5000/api/rentals/user/${userId}`);
      setRentals(response.data || []);
      setFilteredRentals(response.data || []);
    } catch (error) {
      console.error('Error fetching rentals:', error);
      toast.error('Failed to load rental history');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'history') {
      fetchRentals();
    }
  }, [activeTab]);

  // Filter rentals by status
  useEffect(() => {
    if (statusFilter === 'all') {
      setFilteredRentals(rentals);
    } else {
      setFilteredRentals(rentals.filter(rental => rental.status === statusFilter));
    }
  }, [statusFilter, rentals]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.put(`http://localhost:5000/api/users/${user.id}`, formData);
      const updatedUser = { ...storedUser, ...formData };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setUser(formData);
      setIsEditing(false);
      toast.success('Profile updated successfully');
    } catch (error) {
      console.error('Error updating user:', error);
      toast.error('Failed to update profile');
    }
  };

  const getStatusBadge = (status) => {
    const statusClasses = {
      completed: 'bg-green-100 text-green-800',
      active: 'bg-blue-100 text-blue-800',
      cancelled: 'bg-red-100 text-red-800',
      pending: 'bg-yellow-100 text-yellow-800'
    };

    const statusIcons = {
      completed: <FiCheckCircle className="mr-1" />,
      active: <FiClock className="mr-1" />,
      cancelled: <FiXCircle className="mr-1" />,
      pending: <FiClock className="mr-1" />
    };

    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${statusClasses[status]}`}>
        {statusIcons[status]}
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const formatCurrency = (amount) => {
    const formattedAmount = new Intl.NumberFormat('en-IN').format(amount || 150);
    return `Rs ${formattedAmount}`;
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header with Back Button */}
        <div className="flex items-center justify-between mb-8">
          <button 
            onClick={() => navigate(-1)} 
            className="flex items-center text-blue-600 hover:text-blue-800"
          >
            <FiArrowLeft className="mr-1" />
            Back
          </button>
          <div className="text-right">
            <h1 className="text-3xl font-bold text-gray-800">User Dashboard</h1>
            <p className="text-gray-600 mt-1">
              {activeTab === 'profile' ? 'Manage your account' : 'View your rental history'}
            </p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex justify-center mb-8">
          <div className="inline-flex rounded-lg bg-white p-1 shadow-sm border border-gray-200">
            <button
              onClick={() => setActiveTab('profile')}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${
                activeTab === 'profile' ? 'bg-blue-600 text-white' : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              Profile
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${
                activeTab === 'history' ? 'bg-blue-600 text-white' : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              Rental History
            </button>
          </div>
        </div>

        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-semibold text-gray-800">My Profile</h2>
                {!isEditing && (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                  >
                    <FiEdit size={16} />
                    Edit Profile
                  </button>
                )}
              </div>
            </div>

            {!isEditing ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-6">
                {/* Personal Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-medium text-gray-800">Personal Information</h3>
                  <div className="space-y-2 divide-y divide-gray-100">
                    <InfoRow label="Full Name" value={user.name} />
                    <InfoRow label="Email" value={user.email} />
                    <InfoRow label="Primary Phone" value={user.primaryPhone} />
                    <InfoRow label="Address" value={user.address} />
                    <InfoRow label="ID Proof Number" value={user.idProof} />
                  </div>
                </div>

                {/* Account Details */}
                <div className="space-y-4">
                  <h3 className="text-lg font-medium text-gray-800">Account Details</h3>
                  <div className="space-y-2 divide-y divide-gray-100">
                    <InfoRow label="Membership" value={user.membership} />
                    {/* <InfoRow label="Member Since" value={formatDate(user.joinDate)} /> */}
                  </div>

                  {/* Rental Statistics */}
                  <div className="mt-8 bg-blue-50 p-4 rounded-lg">
                    <h4 className="font-medium text-blue-800">Rental Statistics</h4>
                    <div className="grid grid-cols-3 gap-4 mt-3">
                      <div className="bg-white p-3 rounded-lg shadow-xs text-center">
                        <p className="text-2xl font-bold text-blue-800">{rentals.length}</p>
                        <p className="text-xs text-gray-500">Total Rentals</p>
                      </div>
                      <div className="bg-white p-3 rounded-lg shadow-xs text-center">
                        <p className="text-2xl font-bold text-blue-800">
                          {rentals.filter(r => r.status === 'completed').length}
                        </p>
                        <p className="text-xs text-gray-500">Completed</p>
                      </div>
                      <div className="bg-white p-3 rounded-lg shadow-xs text-center">
                        <p className="text-2xl font-bold text-blue-800">
                          {rentals.filter(r => r.status === 'active').length}
                        </p>
                        <p className="text-xs text-gray-500">Active</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Personal Information Form */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-medium text-gray-800">Personal Information</h3>

                    <div className="relative">
                      <FiUser className="absolute left-3 top-3 text-gray-400" />
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        required
                        placeholder="Full Name"
                      />
                    </div>

                    <div className="relative">
                      <FiMail className="absolute left-3 top-3 text-gray-400" />
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        required
                        placeholder="Email Address"
                        readOnly
                      />
                    </div>

                    <div className="relative">
                      <FiPhone className="absolute left-3 top-3 text-gray-400" />
                      <input
                        type="tel"
                        name="primaryPhone"
                        value={formData.primaryPhone}
                        onChange={handleInputChange}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        required
                        placeholder="Primary Phone"
                      />
                    </div>

                    <div className="relative">
                      <FiHome className="absolute left-3 top-3 text-gray-400" />
                      <input
                        type="text"
                        name="address"
                        value={formData.address}
                        onChange={handleInputChange}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        required
                        placeholder="Address"
                      />
                    </div>

                    <div className="relative">
                      <FiShield className="absolute left-3 top-3 text-gray-400" />
                      <input
                        type="text"
                        name="idProof"
                        value={formData.idProof}
                        onChange={handleInputChange}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        required
                        placeholder="ID Proof Number"
                        readOnly
                      />
                    </div>
                  </div>

                  {/* Account Information */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-medium text-gray-800">Account Information</h3>
                    
                    <div className="relative">
                      <FiShield className="absolute left-3 top-3 text-gray-400" />
                      <select
                        name="membership"
                        value={formData.membership}
                        onChange={handleInputChange}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none bg-white"
                        disabled
                      >
                        <option value="Standard">Standard</option>
                        <option value="Premium">Premium</option>
                        <option value="Gold">Gold</option>
                      </select>
                    </div>

                    <div className="flex justify-end items-end h-full">
                      <div className="flex space-x-3">
                        <button
                          type="button"
                          onClick={() => setIsEditing(false)}
                          className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-6 py-2 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition"
                        >
                          Save Changes
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </form>
            )}
          </div>
        )}

        {/* Rental History Tab */}
        {activeTab === 'history' && (
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="text-2xl font-semibold text-gray-800">Rental History</h2>
                  <p className="text-gray-600 mt-1">
                    {filteredRentals.length} {filteredRentals.length === 1 ? 'rental' : 'rentals'} found
                  </p>
                </div>
                <div className="mt-4 md:mt-0 relative">
                  <div className="relative">
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="block appearance-none w-full md:w-48 bg-white border border-gray-300 text-gray-700 py-2 px-4 pr-8 rounded-lg leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="all">All Statuses</option>
                      <option value="completed">Completed</option>
                      <option value="active">Active</option>
                      <option value="cancelled">Cancelled</option>
                      <option value="pending">Pending</option>
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                      <FiChevronDown />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {isLoading ? (
              <div className="p-12 text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
                <p className="mt-4 text-gray-600">Loading your rentals...</p>
              </div>
            ) : filteredRentals.length === 0 ? (
              <div className="p-12 text-center">
                <div className="mx-auto w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                  <FiUser className="w-10 h-10 text-blue-600" />
                </div>
                <h3 className="text-lg font-medium text-gray-700">No rentals found</h3>
                <p className="text-gray-500 mt-1 mb-4">
                  {statusFilter === 'all' 
                    ? "You haven't made any rentals yet." 
                    : `You don't have any ${statusFilter} rentals.`}
                </p>
                <button
                  onClick={() => navigate('/bikes')}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Browse Bicycles
                </button>
              </div>
            ) : (
              <div className="divide-y divide-gray-200">
                {filteredRentals.map(rental => (
                  <div 
                    key={rental._id} 
                    className="p-6 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                      <div className="flex items-start space-x-4">
                        <div className="flex-shrink-0">
                          {/* Bike image placeholder */}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-lg font-medium text-gray-900 mb-1">
                            {rental.bikeName || 'Mountain Pro'}
                          </h3>
                          <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-gray-500">
                            <span className="flex items-center">
                              <FiClock className="mr-1" />
                              {formatDate(rental.startDate)} - {formatDate(rental.endDate)}
                            </span>
                            <span className="flex items-center">
                              {formatCurrency(rental.totalAmount)}
                            </span>
                            <span>Duration: {rental.duration} {rental.rentalType === 'hourly' ? 'hours' : 'days'}</span>
                          </div>
                        </div>
                      </div>
                      <div className="mt-4 md:mt-0">
                        {getStatusBadge(rental.status)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserDashboard;