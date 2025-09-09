import axios from 'axios';
import React, { useState, useEffect } from 'react';
import { 
  FiUser, FiMail, FiPhone, FiHome, FiShield, 
  FiClock, FiCheckCircle, FiXCircle, FiFilter, 
  FiChevronDown, FiArrowLeft, FiDollarSign, 
  FiRefreshCw, FiEye, FiPrinter,
  FiChevronLeft, FiChevronRight
} from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

const Order = () => {
  const navigate = useNavigate();
  const [bicycles, setBicycles] = useState([]);
  const [filteredBicycles, setFilteredBicycles] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedBicycle, setSelectedBicycle] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);

  // Fetch bicycles from backend
  useEffect(() => {
    const fetchBicycles = async () => {
      try {
        setIsLoading(true);
        const response = await axios.get('http://localhost:5000/api/bicycles/all');
        setBicycles(response.data);
        setFilteredBicycles(response.data);
      } catch (error) {
        console.error('Error fetching bicycles:', error);
        toast.error('Failed to load bicycles');

        // fallback mock data
        const mockBicycles = [
          {
            _id: '1',
            name: 'Mountain Bike Pro',
            brand: 'Trek',
            type: 'Mountain',
            color: 'Red',
            model: 'X-Caliber 8',
            hourlyRate: 1500,
            dailyRate: 6000,
            description: 'Premium mountain bike for off-road adventures',
            location: 'Colombo Central',
            status: 'available',
            partnerId: { name: 'John Sports', email: 'john@sports.com', phone: '077-654-3210' }
          },
          {
            _id: '2',
            name: 'City Cruiser',
            brand: 'Schwinn',
            type: 'City',
            color: 'Blue',
            model: 'Discover',
            hourlyRate: 1000,
            dailyRate: 4000,
            description: 'Comfortable city bike for urban commuting',
            location: 'Kandy',
            status: 'rented',
            partnerId: { name: 'Jane Cycles', email: 'jane@cycles.com', phone: '077-456-7890' }
          }
        ];
        setBicycles(mockBicycles);
        setFilteredBicycles(mockBicycles);
      } finally {
        setIsLoading(false);
      }
    };
    fetchBicycles();
  }, []);

  // Filter bicycles by status
  useEffect(() => {
    let filtered = bicycles;
    if (statusFilter !== 'all') {
      filtered = filtered.filter(bicycle => bicycle.status === statusFilter);
    }
    setFilteredBicycles(filtered);
    setCurrentPage(1);
  }, [statusFilter, bicycles]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-LK', {
      style: 'currency',
      currency: 'LKR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount || 0);
  };

  const refreshBicycles = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get('http://localhost:5000/api/bicycles/all');
      setBicycles(response.data);
      setFilteredBicycles(response.data);
      toast.success('Bicycles refreshed successfully');
    } catch (error) {
      console.error('Error refreshing bicycles:', error);
      toast.error('Failed to refresh bicycles');
    } finally {
      setIsLoading(false);
    }
  };

  const openBicycleDetails = (bicycle) => {
    setSelectedBicycle(bicycle);
    setShowDetailsModal(true);
  };

  const closeBicycleDetails = () => {
    setShowDetailsModal(false);
    setSelectedBicycle(null);
  };

  const printBicycleDetails = () => {
    window.print();
  };

  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentBicycles = filteredBicycles.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredBicycles.length / itemsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  // Badge colors
  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'available':
        return 'bg-green-100 text-green-800';
      case 'rented':
        return 'bg-blue-100 text-blue-800';
      case 'maintenance':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <button 
            onClick={() => navigate(-1)} 
            className="flex items-center text-[#67103d] hover:opacity-80 transition-colors"
          >
            <FiArrowLeft className="mr-1" />
            Back
          </button>
          <div className="text-right">
            <h1 className="text-3xl font-bold text-gray-800">Bicycle Management</h1>
            <p className="text-gray-600 mt-1">View and manage all bicycles in the system</p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <div className="flex flex-col sm:flex-row gap-3 justify-between">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#67103d] focus:border-[#67103d] transition-colors"
            >
              <option value="all">All Status</option>
              <option value="available">Available</option>
              <option value="rented">Rented</option>
              <option value="maintenance">Maintenance</option>
            </select>
            
            <button
              onClick={refreshBicycles}
              className="flex items-center justify-center gap-2 px-4 py-2 bg-[#67103d] text-white rounded-lg hover:opacity-90 transition-colors"
            >
              <FiRefreshCw className="mr-1" />
              Refresh
            </button>
          </div>
        </div>

        {/* List */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-2xl font-semibold text-gray-800">All Bicycles</h2>
            <p className="text-gray-600 mt-1">
              {filteredBicycles.length} {filteredBicycles.length === 1 ? 'bicycle' : 'bicycles'} found
            </p>
          </div>

          {isLoading ? (
            <div className="p-12 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#67103d] mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading bicycles...</p>
            </div>
          ) : filteredBicycles.length === 0 ? (
            <div className="p-12 text-center">
              <h3 className="text-lg font-medium text-gray-700">No bicycles found</h3>
              <p className="text-gray-500 mt-1">No bicycles match your criteria.</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Bicycle</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Brand & Model</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Location</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rates</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {currentBicycles.map(bicycle => (
                      <tr key={bicycle._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div className="flex items-center">
                            <div className="h-10 w-10 bg-white bg-opacity-10 rounded-lg flex items-center justify-center">
                              <span className="text-[#67103d]">🚴</span>
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">{bicycle.name}</div>
                              <div className="text-sm text-gray-500">ID: #{bicycle._id?.substring(0, 6).toUpperCase()}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-900">{bicycle.brand}</div>
                          <div className="text-sm text-gray-500">{bicycle.model}</div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="px-2 py-1 text-xs font-medium bg-gray-100 text-gray-800 rounded-full capitalize">
                            {bicycle.type}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500">{bicycle.location}</td>
                        <td className="px-6 py-4">
                          <div className="flex flex-col">
                            <span className="text-sm font-medium">{formatCurrency(bicycle.hourlyRate)}/hr</span>
                            <span className="text-sm text-gray-500">{formatCurrency(bicycle.dailyRate)}/day</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadgeClass(bicycle.status)}`}>
                            {bicycle.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm font-medium">
                          <button
                            onClick={() => openBicycleDetails(bicycle)}
                            className="text-[#67103d] hover:opacity-80 p-1 rounded"
                          >
                            <FiEye size={18} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex justify-between">
                  <div className="text-sm text-gray-700">
                    Showing {indexOfFirstItem + 1} to {Math.min(indexOfLastItem, filteredBicycles.length)} of {filteredBicycles.length} results
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => paginate(currentPage - 1)}
                      disabled={currentPage === 1}
                      className="px-3 py-1 rounded-md border bg-white text-gray-700 disabled:text-gray-400 disabled:bg-gray-100"
                    >
                      <FiChevronLeft size={16} />
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                      <button
                        key={page}
                        onClick={() => paginate(page)}
                        className={`px-3 py-1 rounded-md border ${
                          currentPage === page
                            ? 'bg-[#67103d] text-white border-[#67103d]'
                            : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        {page}
                      </button>
                    ))}
                    <button
                      onClick={() => paginate(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className="px-3 py-1 rounded-md border bg-white text-gray-700 disabled:text-gray-400 disabled:bg-gray-100"
                    >
                      <FiChevronRight size={16} />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Details Modal */}
      {showDetailsModal && selectedBicycle && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-auto">
            <div className="p-6">
              <div className="flex justify-between items-center border-b pb-4">
                <h3 className="text-lg font-semibold text-gray-800">
                  Bicycle Details - #{selectedBicycle._id?.substring(0, 6).toUpperCase()}
                </h3>
                <div className="flex space-x-2">
                  <button onClick={printBicycleDetails} className="text-gray-600 hover:text-gray-800">
                    <FiPrinter size={18} />
                  </button>
                  <button onClick={closeBicycleDetails} className="text-gray-500 hover:text-gray-700 text-2xl">
                    &times;
                  </button>
                </div>
              </div>

              {/* Modal content */}
              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium text-gray-700 border-b pb-2">Bicycle Information</h4>
                  <p>Name: {selectedBicycle.name}</p>
                  <p>Brand: {selectedBicycle.brand}</p>
                  <p>Model: {selectedBicycle.model}</p>
                  <p>Type: {selectedBicycle.type}</p>
                  <p>Color: {selectedBicycle.color}</p>
                </div>
                <div>
                  <h4 className="font-medium text-gray-700 border-b pb-2">Rental Information</h4>
                  <p>Hourly Rate: {formatCurrency(selectedBicycle.hourlyRate)}</p>
                  <p>Daily Rate: {formatCurrency(selectedBicycle.dailyRate)}</p>
                  <p>Location: {selectedBicycle.location}</p>
                  <p>Status: {selectedBicycle.status}</p>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t flex justify-end">
                <button
                  onClick={closeBicycleDetails}
                  className="px-4 py-2 bg-[#67103d] text-white rounded-lg hover:opacity-90"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Order;
