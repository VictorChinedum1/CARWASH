import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';
import { Lock, Eye, EyeOff, ArrowLeft } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AdminResetPassword = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    if (!token) {
      toast.error('Invalid reset link');
      navigate('/admin');
    }
  }, [token, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    
    if (newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    
    setIsLoading(true);
    try {
      await axios.post(`${API}/admin/reset-password`, {
        token,
        new_password: newPassword,
      });
      
      setIsSuccess(true);
      toast.success('Password reset successfully!');
    } catch (error) {
      console.error('Error resetting password:', error);
      toast.error(error.response?.data?.detail || 'Failed to reset password. Link may be expired.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center px-6" data-testid="reset-success">
        <div className="max-w-md w-full text-center">
          <div className="bg-white border border-border p-8">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-2xl font-heading font-bold uppercase mb-4">Password Reset!</h2>
            <p className="text-text-muted mb-6">Your password has been successfully reset.</p>
            <Link
              to="/admin"
              data-testid="login-btn"
              className="block bg-primary text-white hover:bg-primary-hover py-3 font-bold uppercase transition-all"
            >
              Login Now
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center px-6" data-testid="reset-password-page">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-heading font-bold uppercase tracking-tighter mb-2">
            CEE<span className="text-primary">DD</span>
          </h1>
          <p className="text-text-muted">Reset Your Password</p>
        </div>

        <div className="bg-white border border-border p-8">
          <div className="flex items-center mb-6">
            <Lock className="text-primary mr-3" size={24} />
            <h2 className="text-2xl font-heading font-bold uppercase">New Password</h2>
          </div>

          <form onSubmit={handleSubmit} data-testid="reset-password-form">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold uppercase tracking-wider mb-2">
                  New Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    data-testid="new-password-input"
                    required
                    minLength={6}
                    className="w-full bg-white border border-border h-12 px-4 pr-12 outline-none focus:border-primary"
                    placeholder="Enter new password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-text-muted"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold uppercase tracking-wider mb-2">
                  Confirm Password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  data-testid="confirm-password-input"
                  required
                  className="w-full bg-white border border-border h-12 px-4 outline-none focus:border-primary"
                  placeholder="Confirm new password"
                />
              </div>

              <button
                type="submit"
                data-testid="reset-submit-btn"
                disabled={isLoading}
                className="w-full bg-primary text-white hover:bg-primary-hover disabled:bg-primary/50 py-3 font-bold uppercase transition-all"
              >
                {isLoading ? 'Resetting...' : 'Reset Password'}
              </button>
            </div>
          </form>

          <Link
            to="/admin"
            className="flex items-center justify-center mt-6 text-text-muted hover:text-primary transition-colors"
          >
            <ArrowLeft size={18} className="mr-2" />
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminResetPassword;
