import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { toast } from 'sonner';
import { User, Lock, Mail, Eye, EyeOff } from 'lucide-react';
import AdminHeader from '@/components/AdminHeader';
import AnimatedSection from '@/components/AnimatedSection';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AdminProfile = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [profile, setProfile] = useState({ username: '', email: '' });
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const [passwordForm, setPasswordForm] = useState({
    current_password: '',
    new_password: '',
    confirm_password: '',
  });
  
  const [usernameForm, setUsernameForm] = useState({
    new_username: '',
    password: '',
  });
  
  const [emailForm, setEmailForm] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    if (!token) {
      navigate('/admin');
      return;
    }
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('admin_token');
      const response = await axios.get(`${API}/admin/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProfile(response.data);
      setEmailForm(response.data.email);
    } catch (error) {
      console.error('Error fetching profile:', error);
      if (error.response?.status === 401) {
        localStorage.removeItem('admin_token');
        navigate('/admin');
      }
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    
    if (passwordForm.new_password !== passwordForm.confirm_password) {
      toast.error('New passwords do not match');
      return;
    }
    
    if (passwordForm.new_password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    
    setIsLoading(true);
    try {
      const token = localStorage.getItem('admin_token');
      await axios.put(`${API}/admin/change-password`, {
        current_password: passwordForm.current_password,
        new_password: passwordForm.new_password,
      }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success('Password changed successfully!');
      setPasswordForm({ current_password: '', new_password: '', confirm_password: '' });
    } catch (error) {
      console.error('Error changing password:', error);
      toast.error(error.response?.data?.detail || 'Failed to change password');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChangeUsername = async (e) => {
    e.preventDefault();
    
    if (!usernameForm.new_username.trim()) {
      toast.error('Username cannot be empty');
      return;
    }
    
    setIsLoading(true);
    try {
      const token = localStorage.getItem('admin_token');
      const response = await axios.put(`${API}/admin/change-username`, usernameForm, {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      // Update token with new username
      localStorage.setItem('admin_token', response.data.access_token);
      setProfile({ ...profile, username: response.data.new_username });
      toast.success('Username changed successfully!');
      setUsernameForm({ new_username: '', password: '' });
    } catch (error) {
      console.error('Error changing username:', error);
      toast.error(error.response?.data?.detail || 'Failed to change username');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChangeEmail = async (e) => {
    e.preventDefault();
    
    if (!emailForm.includes('@')) {
      toast.error('Please enter a valid email');
      return;
    }
    
    setIsLoading(true);
    try {
      const token = localStorage.getItem('admin_token');
      await axios.put(`${API}/admin/change-email?email=${encodeURIComponent(emailForm)}`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProfile({ ...profile, email: emailForm });
      toast.success('Recovery email updated!');
    } catch (error) {
      console.error('Error changing email:', error);
      toast.error('Failed to update email');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface" data-testid="admin-profile">
      <AdminHeader title={t('admin.profile')} />

      {/* Profile Content */}
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Current Profile Info */}
          <AnimatedSection>
            <div className="bg-white border border-border p-8">
              <h2 className="text-2xl font-heading font-bold uppercase mb-6 flex items-center">
                <User className="mr-3 text-primary" size={24} />
                Current Profile
              </h2>
              <div className="space-y-4">
                <div className="p-4 bg-surface border border-border">
                  <p className="text-xs text-text-muted uppercase mb-1">Username</p>
                  <p className="text-xl font-bold" data-testid="current-username">{profile.username}</p>
                </div>
                <div className="p-4 bg-surface border border-border">
                  <p className="text-xs text-text-muted uppercase mb-1">Recovery Email</p>
                  <p className="text-xl font-bold" data-testid="current-email">{profile.email}</p>
                </div>
              </div>
            </div>
          </AnimatedSection>

          {/* Change Password */}
          <AnimatedSection>
            <div className="bg-white border border-border p-8">
              <h2 className="text-2xl font-heading font-bold uppercase mb-6 flex items-center">
                <Lock className="mr-3 text-primary" size={24} />
                Change Password
              </h2>
              <form onSubmit={handleChangePassword} data-testid="change-password-form">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold uppercase mb-2">Current Password</label>
                    <div className="relative">
                      <input
                        type={showCurrentPassword ? 'text' : 'password'}
                        value={passwordForm.current_password}
                        onChange={(e) => setPasswordForm({ ...passwordForm, current_password: e.target.value })}
                        data-testid="current-password-input"
                        required
                        className="w-full bg-white border border-border h-12 px-4 pr-12 outline-none focus:border-primary"
                      />
                      <button
                        type="button"
                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                        className="absolute right-3 top-3 text-text-muted"
                      >
                        {showCurrentPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold uppercase mb-2">New Password</label>
                    <div className="relative">
                      <input
                        type={showNewPassword ? 'text' : 'password'}
                        value={passwordForm.new_password}
                        onChange={(e) => setPasswordForm({ ...passwordForm, new_password: e.target.value })}
                        data-testid="new-password-input"
                        required
                        minLength={6}
                        className="w-full bg-white border border-border h-12 px-4 pr-12 outline-none focus:border-primary"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        className="absolute right-3 top-3 text-text-muted"
                      >
                        {showNewPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold uppercase mb-2">Confirm New Password</label>
                    <input
                      type="password"
                      value={passwordForm.confirm_password}
                      onChange={(e) => setPasswordForm({ ...passwordForm, confirm_password: e.target.value })}
                      data-testid="confirm-password-input"
                      required
                      className="w-full bg-white border border-border h-12 px-4 outline-none focus:border-primary"
                    />
                  </div>
                  <button
                    type="submit"
                    data-testid="change-password-btn"
                    disabled={isLoading}
                    className="w-full bg-primary text-white hover:bg-primary-hover disabled:bg-primary/50 py-3 font-bold uppercase transition-all"
                  >
                    {isLoading ? 'Changing...' : 'Change Password'}
                  </button>
                </div>
              </form>
            </div>
          </AnimatedSection>

          {/* Change Username */}
          <AnimatedSection>
            <div className="bg-white border border-border p-8">
              <h2 className="text-2xl font-heading font-bold uppercase mb-6 flex items-center">
                <User className="mr-3 text-primary" size={24} />
                Change Username
              </h2>
              <form onSubmit={handleChangeUsername} data-testid="change-username-form">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold uppercase mb-2">New Username</label>
                    <input
                      type="text"
                      value={usernameForm.new_username}
                      onChange={(e) => setUsernameForm({ ...usernameForm, new_username: e.target.value })}
                      data-testid="new-username-input"
                      required
                      className="w-full bg-white border border-border h-12 px-4 outline-none focus:border-primary"
                      placeholder="Enter new username"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold uppercase mb-2">Confirm with Password</label>
                    <input
                      type="password"
                      value={usernameForm.password}
                      onChange={(e) => setUsernameForm({ ...usernameForm, password: e.target.value })}
                      data-testid="username-password-input"
                      required
                      className="w-full bg-white border border-border h-12 px-4 outline-none focus:border-primary"
                      placeholder="Enter your password"
                    />
                  </div>
                  <button
                    type="submit"
                    data-testid="change-username-btn"
                    disabled={isLoading}
                    className="w-full bg-primary text-white hover:bg-primary-hover disabled:bg-primary/50 py-3 font-bold uppercase transition-all"
                  >
                    {isLoading ? 'Changing...' : 'Change Username'}
                  </button>
                </div>
              </form>
            </div>
          </AnimatedSection>

          {/* Change Recovery Email */}
          <AnimatedSection>
            <div className="bg-white border border-border p-8">
              <h2 className="text-2xl font-heading font-bold uppercase mb-6 flex items-center">
                <Mail className="mr-3 text-primary" size={24} />
                Recovery Email
              </h2>
              <form onSubmit={handleChangeEmail} data-testid="change-email-form">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold uppercase mb-2">Email Address</label>
                    <input
                      type="email"
                      value={emailForm}
                      onChange={(e) => setEmailForm(e.target.value)}
                      data-testid="recovery-email-input"
                      required
                      className="w-full bg-white border border-border h-12 px-4 outline-none focus:border-primary"
                      placeholder="your@email.com"
                    />
                  </div>
                  <p className="text-sm text-text-muted">
                    This email will be used to send password reset links if you forget your password.
                  </p>
                  <button
                    type="submit"
                    data-testid="change-email-btn"
                    disabled={isLoading}
                    className="w-full bg-primary text-white hover:bg-primary-hover disabled:bg-primary/50 py-3 font-bold uppercase transition-all"
                  >
                    {isLoading ? 'Updating...' : 'Update Email'}
                  </button>
                </div>
              </form>
            </div>
          </AnimatedSection>
        </div>
      </div>
    </div>
  );
};

export default AdminProfile;
