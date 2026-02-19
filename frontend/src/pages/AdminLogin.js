import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';
import { Lock, User } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AdminLogin = () => {
  const navigate = useNavigate();
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await axios.post(`${API}/admin/login`, credentials);
      localStorage.setItem('admin_token', response.data.access_token);
      toast.success('Login successful!');
      navigate('/admin/dashboard');
    } catch (error) {
      console.error('Login error:', error);
      toast.error('Invalid credentials');
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await axios.post(`${API}/admin/forgot-password`, { email: resetEmail });
      toast.success('If an account exists with this email, a reset link has been sent!');
      setShowForgotPassword(false);
      setResetEmail('');
    } catch (error) {
      console.error('Forgot password error:', error);
      toast.error('Failed to send reset email');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center px-6" data-testid="admin-login-page">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-heading font-bold uppercase tracking-tighter mb-2">
            CEE<span className="text-primary">DD</span>
          </h1>
          <p className="text-text-muted">Admin Panel</p>
        </div>

        <div className="bg-white border border-border p-8">
          <h2 className="text-2xl font-heading font-bold uppercase mb-6">Admin Login</h2>

          <form onSubmit={handleSubmit} data-testid="admin-login-form">
            <div className="mb-4">
              <label className="block text-sm font-bold uppercase tracking-wider mb-2" htmlFor="username">
                Username
              </label>
              <div className="relative">
                <User className="absolute left-3 top-3 text-text-muted" size={20} />
                <input
                  type="text"
                  id="username"
                  data-testid="admin-username-input"
                  value={credentials.username}
                  onChange={(e) => setCredentials({ ...credentials, username: e.target.value })}
                  required
                  className="w-full bg-white border border-border text-text-main pl-10 pr-4 h-12 outline-none focus:border-primary"
                  placeholder="admin"
                />
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-bold uppercase tracking-wider mb-2" htmlFor="password">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 text-text-muted" size={20} />
                <input
                  type="password"
                  id="password"
                  data-testid="admin-password-input"
                  value={credentials.password}
                  onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
                  required
                  className="w-full bg-white border border-border text-text-main pl-10 pr-4 h-12 outline-none focus:border-primary"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              data-testid="admin-login-btn"
              disabled={isLoading}
              className="w-full bg-primary text-white hover:bg-primary-hover disabled:bg-primary/50 py-3 font-bold tracking-wider uppercase transition-all"
            >
              {isLoading ? 'Logging in...' : 'Login'}
            </button>

            <button
              type="button"
              onClick={() => setShowForgotPassword(true)}
              data-testid="forgot-password-link"
              className="w-full mt-3 text-primary hover:underline text-sm"
            >
              Forgot your password?
            </button>
          </form>

          <div className="mt-6 p-4 bg-surface border-l-4 border-primary">
            <p className="text-xs text-text-muted">
              <strong>Default Credentials:</strong><br />
              Username: admin<br />
              Password: admin123
            </p>
          </div>
        </div>

        {/* Forgot Password Modal */}
        {showForgotPassword && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-6" data-testid="forgot-password-modal">
            <div className="bg-white border border-border p-8 max-w-md w-full">
              <h3 className="text-2xl font-heading font-bold uppercase mb-4">Reset Password</h3>
              <p className="text-text-muted mb-6">Enter your recovery email address to receive a password reset link.</p>
              
              <form onSubmit={handleForgotPassword}>
                <input
                  type="email"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  data-testid="reset-email-input"
                  required
                  placeholder="your@email.com"
                  className="w-full bg-white border border-border h-12 px-4 mb-4 outline-none focus:border-primary"
                />
                
                <div className="flex space-x-4">
                  <button
                    type="button"
                    onClick={() => setShowForgotPassword(false)}
                    className="flex-1 px-4 py-3 bg-surface text-text-main hover:bg-border font-bold uppercase transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    data-testid="send-reset-btn"
                    disabled={isLoading}
                    className="flex-1 px-4 py-3 bg-primary text-white hover:bg-primary-hover disabled:bg-primary/50 font-bold uppercase transition-all"
                  >
                    {isLoading ? 'Sending...' : 'Send Link'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminLogin;