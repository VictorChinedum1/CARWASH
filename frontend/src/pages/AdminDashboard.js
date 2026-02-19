import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { toast } from 'sonner';
import { CheckCircle, XCircle, Clock, Filter } from 'lucide-react';
import AdminHeader from '@/components/AdminHeader';
import AnimatedSection from '@/components/AnimatedSection';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [bookings, setBookings] = useState([]);
  const [filteredBookings, setFilteredBookings] = useState([]);
  const [filter, setFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [showDeclineModal, setShowDeclineModal] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [declineReason, setDeclineReason] = useState('time_taken');

  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    if (!token) {
      navigate('/admin');
      return;
    }
    fetchBookings();
  }, []);

  useEffect(() => {
    if (filter === 'all') {
      setFilteredBookings(bookings);
    } else {
      setFilteredBookings(bookings.filter((b) => b.status === filter));
    }
  }, [filter, bookings]);

  const fetchBookings = async () => {
    try {
      const token = localStorage.getItem('admin_token');
      const response = await axios.get(`${API}/admin/bookings`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setBookings(response.data);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      if (error.response?.status === 401) {
        localStorage.removeItem('admin_token');
        navigate('/admin');
      } else {
        toast.error('Failed to fetch bookings');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleApprove = async (bookingId) => {
    try {
      const token = localStorage.getItem('admin_token');
      await axios.put(`${API}/admin/bookings/${bookingId}/approve`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success('Booking approved! SMS sent to customer.');
      fetchBookings();
    } catch (error) {
      console.error('Error approving booking:', error);
      toast.error('Failed to approve booking');
    }
  };

  const handleDecline = async () => {
    if (!selectedBooking) return;

    try {
      const token = localStorage.getItem('admin_token');
      await axios.put(
        `${API}/admin/bookings/${selectedBooking.id}/decline`,
        { status: 'declined', decline_reason: declineReason },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Booking declined! SMS sent to customer.');
      setShowDeclineModal(false);
      setSelectedBooking(null);
      fetchBookings();
    } catch (error) {
      console.error('Error declining booking:', error);
      toast.error('Failed to decline booking');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    navigate('/admin');
  };

  const getStatusBadge = (status) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-800 border-yellow-300',
      approved: 'bg-green-100 text-green-800 border-green-300',
      declined: 'bg-red-100 text-red-800 border-red-300',
    };
    const labels = {
      pending: t('admin.pending'),
      approved: t('admin.approved'),
      declined: t('admin.declined'),
    };
    return (
      <span className={`px-3 py-1 text-xs font-bold uppercase border ${styles[status]}`}>
        {labels[status]}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-surface" data-testid="admin-dashboard">
      <AdminHeader title={t('admin.dashboard')} />

      {/* Dashboard Content */}
      <div className="max-w-[1600px] mx-auto px-6 md:px-12 py-12">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <AnimatedSection>
            <div className="bg-white border border-border p-6">
              <p className="text-text-muted text-sm uppercase mb-2">{t('admin.totalBookings')}</p>
              <p className="text-4xl font-heading font-bold">{bookings.length}</p>
            </div>
          </AnimatedSection>
          <AnimatedSection>
            <div className="bg-yellow-50 border border-yellow-200 p-6">
              <p className="text-yellow-800 text-sm uppercase mb-2">{t('admin.pending')}</p>
              <p className="text-4xl font-heading font-bold text-yellow-800">
                {bookings.filter((b) => b.status === 'pending').length}
              </p>
            </div>
          </AnimatedSection>
          <AnimatedSection>
            <div className="bg-green-50 border border-green-200 p-6">
              <p className="text-green-800 text-sm uppercase mb-2">{t('admin.approved')}</p>
              <p className="text-4xl font-heading font-bold text-green-800">
                {bookings.filter((b) => b.status === 'approved').length}
              </p>
            </div>
          </AnimatedSection>
          <AnimatedSection>
            <div className="bg-red-50 border border-red-200 p-6">
              <p className="text-red-800 text-sm uppercase mb-2">{t('admin.declined')}</p>
              <p className="text-4xl font-heading font-bold text-red-800">
                {bookings.filter((b) => b.status === 'declined').length}
              </p>
            </div>
          </AnimatedSection>
        </div>

        {/* Filters */}
        <div className="flex items-center space-x-4 mb-6">
          <Filter size={20} className="text-text-muted" />
          {[
            { key: 'all', label: t('admin.all') },
            { key: 'pending', label: t('admin.pending') },
            { key: 'approved', label: t('admin.approved') },
            { key: 'declined', label: t('admin.declined') },
          ].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              data-testid={`filter-${key}`}
              className={`px-4 py-2 font-bold uppercase text-sm transition-all ${
                filter === key ? 'bg-primary text-white' : 'bg-white text-text-muted hover:bg-border'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Bookings Table */}
        <div className="bg-white border border-border overflow-hidden" data-testid="bookings-table">
          {isLoading ? (
            <div className="p-12 text-center text-text-muted">Loading bookings...</div>
          ) : filteredBookings.length === 0 ? (
            <div className="p-12 text-center text-text-muted">No bookings found</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-surface border-b border-border">
                  <tr>
                    <th className="text-left p-4 font-bold uppercase text-xs">{t('admin.customer')}</th>
                    <th className="text-left p-4 font-bold uppercase text-xs">{t('admin.phone')}</th>
                    <th className="text-left p-4 font-bold uppercase text-xs">{t('admin.vehicle')}</th>
                    <th className="text-left p-4 font-bold uppercase text-xs">{t('admin.package')}</th>
                    <th className="text-left p-4 font-bold uppercase text-xs">{t('admin.dateTime')}</th>
                    <th className="text-left p-4 font-bold uppercase text-xs">{t('admin.status')}</th>
                    <th className="text-left p-4 font-bold uppercase text-xs">{t('admin.actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBookings.map((booking, index) => (
                    <tr key={booking.id} className="border-b border-border hover:bg-surface" data-testid={`booking-row-${index}`}>
                      <td className="p-4">
                        <p className="font-semibold">{booking.name}</p>
                        <p className="text-sm text-text-muted">{booking.email}</p>
                      </td>
                      <td className="p-4 text-sm">{booking.phone}</td>
                      <td className="p-4 text-sm capitalize">{booking.vehicle_type}</td>
                      <td className="p-4">
                        <span className="text-sm font-bold uppercase">{booking.service_package}</span>
                      </td>
                      <td className="p-4 text-sm">
                        <p>{booking.date}</p>
                        <p className="text-text-muted">{booking.time}</p>
                      </td>
                      <td className="p-4">{getStatusBadge(booking.status)}</td>
                      <td className="p-4">
                        {booking.status === 'pending' && (
                          <div className="flex space-x-2">
                            <button
                              onClick={() => handleApprove(booking.id)}
                              data-testid={`approve-btn-${index}`}
                              className="flex items-center space-x-1 px-3 py-2 bg-green-500 text-white hover:bg-green-600 text-xs font-bold uppercase transition-all"
                            >
                              <CheckCircle size={16} />
                              <span>{t('admin.approve')}</span>
                            </button>
                            <button
                              onClick={() => {
                                setSelectedBooking(booking);
                                setShowDeclineModal(true);
                              }}
                              data-testid={`decline-btn-${index}`}
                              className="flex items-center space-x-1 px-3 py-2 bg-red-500 text-white hover:bg-red-600 text-xs font-bold uppercase transition-all"
                            >
                              <XCircle size={16} />
                              <span>{t('admin.decline')}</span>
                            </button>
                          </div>
                        )}
                        {booking.status === 'approved' && (
                          <span className="text-xs text-green-600 font-semibold">{t('admin.confirmed')}</span>
                        )}
                        {booking.status === 'declined' && (
                          <span className="text-xs text-red-600 font-semibold">
                            {booking.decline_reason === 'time_taken' ? t('admin.timeTaken') : t('admin.outOfService')}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Decline Modal */}
      {showDeclineModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-6" data-testid="decline-modal">
          <div className="bg-white border border-border p-8 max-w-md w-full">
            <h3 className="text-2xl font-heading font-bold uppercase mb-6">{t('admin.declineBooking')}</h3>
            <p className="text-text-muted mb-6">
              {t('admin.declineReason')} <strong>{selectedBooking?.name}</strong>:
            </p>

            <div className="space-y-3 mb-6">
              <label className="flex items-center space-x-3 p-4 border border-border hover:border-primary cursor-pointer">
                <input
                  type="radio"
                  name="decline_reason"
                  value="time_taken"
                  checked={declineReason === 'time_taken'}
                  onChange={(e) => setDeclineReason(e.target.value)}
                  data-testid="decline-reason-time"
                  className="w-4 h-4"
                />
                <span className="text-sm font-semibold">{t('admin.timeSlotTaken')}</span>
              </label>
              <label className="flex items-center space-x-3 p-4 border border-border hover:border-primary cursor-pointer">
                <input
                  type="radio"
                  name="decline_reason"
                  value="out_of_service"
                  checked={declineReason === 'out_of_service'}
                  onChange={(e) => setDeclineReason(e.target.value)}
                  data-testid="decline-reason-service"
                  className="w-4 h-4"
                />
                <span className="text-sm font-semibold">{t('admin.weAreOutOfService')}</span>
              </label>
            </div>

            <div className="flex space-x-4">
              <button
                onClick={() => {
                  setShowDeclineModal(false);
                  setSelectedBooking(null);
                }}
                data-testid="decline-cancel-btn"
                className="flex-1 px-4 py-3 bg-surface text-text-main hover:bg-border font-bold uppercase transition-all"
              >
                {t('admin.cancel')}
              </button>
              <button
                onClick={handleDecline}
                data-testid="decline-confirm-btn"
                className="flex-1 px-4 py-3 bg-red-500 text-white hover:bg-red-600 font-bold uppercase transition-all"
              >
                {t('admin.confirmDecline')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;