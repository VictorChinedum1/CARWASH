import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { toast } from 'sonner';
import { Crown, Users, Star, ChevronDown, ChevronUp } from 'lucide-react';
import AdminHeader from '@/components/AdminHeader';
import AnimatedSection from '@/components/AnimatedSection';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const tierColors = {
  platinum: { bg: 'bg-gradient-to-r from-gray-600 to-gray-800', text: 'text-white', border: 'border-gray-400' },
  gold: { bg: 'bg-gradient-to-r from-yellow-500 to-yellow-600', text: 'text-white', border: 'border-yellow-400' },
  silver: { bg: 'bg-gradient-to-r from-gray-300 to-gray-400', text: 'text-gray-800', border: 'border-gray-300' },
  bronze: { bg: 'bg-gradient-to-r from-orange-600 to-orange-700', text: 'text-white', border: 'border-orange-400' },
};

const tierBenefits = {
  platinum: ['20% discount on all services', 'Priority booking', 'Free premium wax', 'VIP parking'],
  gold: ['15% discount on all services', 'Priority booking', 'Free basic wax'],
  silver: ['10% discount on all services', 'Free tire shine'],
  bronze: ['5% discount on next booking'],
};

const AdminLoyalty = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [loyaltyData, setLoyaltyData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedCustomer, setExpandedCustomer] = useState(null);
  const [customerDetails, setCustomerDetails] = useState({});

  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    if (!token) {
      navigate('/admin');
      return;
    }
    fetchLoyaltyData();
  }, []);

  const fetchLoyaltyData = async () => {
    try {
      const token = localStorage.getItem('admin_token');
      const response = await axios.get(`${API}/admin/loyalty-customers`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setLoyaltyData(response.data);
    } catch (error) {
      console.error('Error fetching loyalty data:', error);
      if (error.response?.status === 401) {
        localStorage.removeItem('admin_token');
        navigate('/admin');
      } else {
        toast.error('Failed to fetch loyalty data');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const fetchCustomerDetails = async (customerId) => {
    if (customerDetails[customerId]) {
      return;
    }
    
    try {
      const token = localStorage.getItem('admin_token');
      const response = await axios.get(`${API}/admin/loyalty-customers/${customerId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCustomerDetails(prev => ({ ...prev, [customerId]: response.data }));
    } catch (error) {
      console.error('Error fetching customer details:', error);
    }
  };

  const toggleCustomer = async (customerId) => {
    if (expandedCustomer === customerId) {
      setExpandedCustomer(null);
    } else {
      setExpandedCustomer(customerId);
      await fetchCustomerDetails(customerId);
    }
  };

  const formatCurrency = (amount) => `₺${(amount || 0).toLocaleString()}`;
  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <div className="text-xl font-bold">Loading loyalty data...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface" data-testid="admin-loyalty">
      <AdminHeader title={t('admin.loyaltyProgram')} />

      {/* Loyalty Content */}
      <div className="max-w-[1600px] mx-auto px-6 md:px-12 py-12">
        {/* Tier Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
          {['platinum', 'gold', 'silver', 'bronze'].map((tier) => (
            <AnimatedSection key={tier}>
              <div className={`${tierColors[tier].bg} ${tierColors[tier].text} p-6 border ${tierColors[tier].border}`} data-testid={`tier-${tier}-card`}>
                <div className="flex items-center justify-between mb-4">
                  <Crown size={24} />
                  <span className="text-xs uppercase font-bold">{tier}</span>
                </div>
                <p className="text-4xl font-heading font-bold">{loyaltyData?.tier_summary?.[tier] || 0}</p>
                <p className="text-sm opacity-80 mt-2">Customers</p>
              </div>
            </AnimatedSection>
          ))}
        </div>

        {/* Tier Benefits */}
        <AnimatedSection>
          <div className="bg-white border border-border p-8 mb-8">
            <h2 className="text-2xl font-heading font-bold uppercase mb-6 flex items-center">
              <Star className="mr-3 text-primary" size={24} />
              Loyalty Tier Benefits
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {Object.entries(tierBenefits).map(([tier, benefits]) => (
                <div key={tier} className={`p-4 border ${tierColors[tier].border} rounded`}>
                  <h3 className={`font-bold uppercase mb-3 ${tier === 'platinum' ? 'text-gray-700' : tier === 'gold' ? 'text-yellow-600' : tier === 'silver' ? 'text-gray-500' : 'text-orange-600'}`}>
                    {tier}
                  </h3>
                  <ul className="text-sm space-y-2">
                    {benefits.map((benefit, idx) => (
                      <li key={idx} className="text-text-muted flex items-start">
                        <span className="text-primary mr-2">✓</span>
                        {benefit}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </AnimatedSection>

        {/* Customers List */}
        <AnimatedSection>
          <div className="bg-white border border-border" data-testid="customers-list">
            <div className="p-6 border-b border-border">
              <h2 className="text-2xl font-heading font-bold uppercase flex items-center">
                <Users className="mr-3 text-primary" size={24} />
                Loyalty Customers ({loyaltyData?.total_customers || 0})
              </h2>
            </div>

            {loyaltyData?.customers?.length > 0 ? (
              <div className="divide-y divide-border">
                {loyaltyData.customers.map((customer, index) => (
                  <div key={customer.id} data-testid={`customer-row-${index}`}>
                    <div
                      className="p-4 hover:bg-surface cursor-pointer transition-colors"
                      onClick={() => toggleCustomer(customer.id)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div className={`w-12 h-12 ${tierColors[customer.loyalty_tier].bg} flex items-center justify-center`}>
                            <Crown className={tierColors[customer.loyalty_tier].text} size={20} />
                          </div>
                          <div>
                            <p className="font-bold">{customer.name}</p>
                            <p className="text-sm text-text-muted">{customer.phone} • {customer.email}</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-8">
                          <div className="text-right">
                            <p className="font-bold">{customer.approved_bookings} visits</p>
                            <p className="text-sm text-text-muted">{formatCurrency(customer.total_spent)} spent</p>
                          </div>
                          <span className={`px-3 py-1 text-xs font-bold uppercase ${tierColors[customer.loyalty_tier].bg} ${tierColors[customer.loyalty_tier].text}`}>
                            {customer.loyalty_tier}
                          </span>
                          {expandedCustomer === customer.id ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                        </div>
                      </div>
                    </div>

                    {/* Expanded Details */}
                    {expandedCustomer === customer.id && customerDetails[customer.id] && (
                      <div className="bg-surface p-6 border-t border-border">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                          <div className="bg-white p-4 border border-border">
                            <p className="text-xs text-text-muted uppercase mb-1">Total Bookings</p>
                            <p className="text-2xl font-bold">{customer.total_bookings}</p>
                          </div>
                          <div className="bg-white p-4 border border-border">
                            <p className="text-xs text-text-muted uppercase mb-1">First Visit</p>
                            <p className="text-lg font-bold">{formatDate(customer.first_booking)}</p>
                          </div>
                          <div className="bg-white p-4 border border-border">
                            <p className="text-xs text-text-muted uppercase mb-1">Last Visit</p>
                            <p className="text-lg font-bold">{formatDate(customer.last_booking)}</p>
                          </div>
                        </div>

                        <h4 className="font-bold uppercase mb-3">Booking History</h4>
                        <div className="bg-white border border-border overflow-hidden">
                          <table className="w-full">
                            <thead className="bg-surface">
                              <tr>
                                <th className="text-left p-3 text-xs uppercase">Date</th>
                                <th className="text-left p-3 text-xs uppercase">Package</th>
                                <th className="text-left p-3 text-xs uppercase">Status</th>
                              </tr>
                            </thead>
                            <tbody>
                              {customerDetails[customer.id].bookings?.slice(0, 5).map((booking, bIdx) => (
                                <tr key={bIdx} className="border-t border-border">
                                  <td className="p-3 text-sm">{booking.date} {booking.time}</td>
                                  <td className="p-3 text-sm uppercase">{booking.service_package}</td>
                                  <td className="p-3">
                                    <span className={`px-2 py-1 text-xs font-bold uppercase ${
                                      booking.status === 'approved' ? 'bg-green-100 text-green-800' :
                                      booking.status === 'declined' ? 'bg-red-100 text-red-800' :
                                      'bg-yellow-100 text-yellow-800'
                                    }`}>
                                      {booking.status}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-12 text-center text-text-muted">
                <Users className="mx-auto mb-4 text-text-muted" size={48} />
                <p>No loyalty customers yet. Customers will appear here after their first booking.</p>
              </div>
            )}
          </div>
        </AnimatedSection>
      </div>
    </div>
  );
};

export default AdminLoyalty;
