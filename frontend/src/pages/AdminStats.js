import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { toast } from 'sonner';
import { TrendingUp, Users, DollarSign, Calendar, BarChart3 } from 'lucide-react';
import AdminHeader from '@/components/AdminHeader';
import AnimatedSection from '@/components/AnimatedSection';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AdminStats = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    if (!token) {
      navigate('/admin');
      return;
    }
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('admin_token');
      const response = await axios.get(`${API}/admin/stats`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
      if (error.response?.status === 401) {
        localStorage.removeItem('admin_token');
        navigate('/admin');
      } else {
        toast.error('Failed to fetch statistics');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (amount) => `₺${amount.toLocaleString()}`;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <div className="text-xl font-bold">Loading statistics...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface" data-testid="admin-stats">
      <AdminHeader title={t('admin.analytics')} />

      {/* Stats Content */}
      <div className="max-w-[1600px] mx-auto px-6 md:px-12 py-12">
        {/* Overview Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
          <AnimatedSection>
            <div className="bg-white border border-border p-6" data-testid="total-bookings-card">
              <div className="flex items-center justify-between mb-4">
                <Calendar className="text-primary" size={24} />
                <span className="text-xs text-text-muted uppercase">Total</span>
              </div>
              <p className="text-4xl font-heading font-bold">{stats?.overview?.total_bookings || 0}</p>
              <p className="text-sm text-text-muted mt-2">Total Bookings</p>
            </div>
          </AnimatedSection>

          <AnimatedSection>
            <div className="bg-green-50 border border-green-200 p-6" data-testid="revenue-card">
              <div className="flex items-center justify-between mb-4">
                <DollarSign className="text-green-600" size={24} />
                <span className="text-xs text-green-600 uppercase">Revenue</span>
              </div>
              <p className="text-4xl font-heading font-bold text-green-800">
                {formatCurrency(stats?.overview?.total_revenue || 0)}
              </p>
              <p className="text-sm text-green-600 mt-2">Total Revenue</p>
            </div>
          </AnimatedSection>

          <AnimatedSection>
            <div className="bg-blue-50 border border-blue-200 p-6" data-testid="customers-card">
              <div className="flex items-center justify-between mb-4">
                <Users className="text-blue-600" size={24} />
                <span className="text-xs text-blue-600 uppercase">Customers</span>
              </div>
              <p className="text-4xl font-heading font-bold text-blue-800">
                {stats?.overview?.unique_customers || 0}
              </p>
              <p className="text-sm text-blue-600 mt-2">
                {stats?.overview?.repeat_customers || 0} repeat customers
              </p>
            </div>
          </AnimatedSection>

          <AnimatedSection>
            <div className="bg-purple-50 border border-purple-200 p-6" data-testid="conversion-card">
              <div className="flex items-center justify-between mb-4">
                <TrendingUp className="text-purple-600" size={24} />
                <span className="text-xs text-purple-600 uppercase">Rate</span>
              </div>
              <p className="text-4xl font-heading font-bold text-purple-800">
                {stats?.overview?.conversion_rate || 0}%
              </p>
              <p className="text-sm text-purple-600 mt-2">Approval Rate</p>
            </div>
          </AnimatedSection>
        </div>

        {/* Status Breakdown & Package Distribution */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <AnimatedSection>
            <div className="bg-white border border-border p-8" data-testid="status-breakdown">
              <h2 className="text-2xl font-heading font-bold uppercase mb-6 flex items-center">
                <BarChart3 className="mr-3 text-primary" size={24} />
                Booking Status
              </h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-yellow-50 border border-yellow-200">
                  <span className="font-bold text-yellow-800">Pending</span>
                  <span className="text-2xl font-bold text-yellow-800">{stats?.overview?.pending || 0}</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-green-50 border border-green-200">
                  <span className="font-bold text-green-800">Approved</span>
                  <span className="text-2xl font-bold text-green-800">{stats?.overview?.approved || 0}</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-red-50 border border-red-200">
                  <span className="font-bold text-red-800">Declined</span>
                  <span className="text-2xl font-bold text-red-800">{stats?.overview?.declined || 0}</span>
                </div>
              </div>
            </div>
          </AnimatedSection>

          <AnimatedSection>
            <div className="bg-white border border-border p-8" data-testid="package-distribution">
              <h2 className="text-2xl font-heading font-bold uppercase mb-6">
                Package Distribution
              </h2>
              <div className="space-y-4">
                {stats?.top_packages?.map(([pkg, count], index) => {
                  const total = stats?.overview?.total_bookings || 1;
                  const percentage = Math.round((count / total) * 100);
                  const colors = ['bg-primary', 'bg-blue-400', 'bg-blue-300'];
                  
                  return (
                    <div key={pkg} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="font-bold uppercase">{pkg}</span>
                        <span className="text-text-muted">{count} ({percentage}%)</span>
                      </div>
                      <div className="h-4 bg-surface rounded overflow-hidden">
                        <div
                          className={`h-full ${colors[index] || 'bg-primary'} transition-all duration-500`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </AnimatedSection>
        </div>

        {/* Trends Chart */}
        <AnimatedSection>
          <div className="bg-white border border-border p-8" data-testid="trends-section">
            <h2 className="text-2xl font-heading font-bold uppercase mb-6 flex items-center">
              <TrendingUp className="mr-3 text-primary" size={24} />
              Last 30 Days Trends
            </h2>
            
            {stats?.trends?.length > 0 ? (
              <div className="overflow-x-auto">
                <div className="flex items-end space-x-2 h-64 min-w-[600px]">
                  {stats.trends.map((day, index) => {
                    const maxBookings = Math.max(...stats.trends.map(d => d.total)) || 1;
                    const height = (day.total / maxBookings) * 100;
                    
                    return (
                      <div key={day.date} className="flex-1 flex flex-col items-center group">
                        <div className="w-full relative" style={{ height: '200px' }}>
                          <div
                            className="absolute bottom-0 w-full bg-primary hover:bg-primary-hover transition-all rounded-t"
                            style={{ height: `${height}%`, minHeight: day.total > 0 ? '8px' : '0' }}
                          />
                          {/* Tooltip */}
                          <div className="absolute -top-12 left-1/2 transform -translate-x-1/2 bg-black text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                            {day.total} bookings • ₺{day.revenue}
                          </div>
                        </div>
                        <p className="text-[10px] text-text-muted mt-2 rotate-45 origin-left">
                          {day.date.slice(5)}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <p className="text-center text-text-muted py-12">No booking data available yet</p>
            )}
          </div>
        </AnimatedSection>
      </div>
    </div>
  );
};

export default AdminStats;
