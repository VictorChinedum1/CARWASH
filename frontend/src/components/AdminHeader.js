import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LogOut, LayoutDashboard, BarChart3, Crown, Settings, User, Globe } from 'lucide-react';

const AdminHeader = ({ title = 'Admin' }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t, i18n } = useTranslation();

  const toggleLanguage = () => {
    const currentLang = i18n.language?.startsWith('en') ? 'en' : 'tr';
    const newLang = currentLang === 'en' ? 'tr' : 'en';
    i18n.changeLanguage(newLang);
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    navigate('/admin');
  };

  const isActive = (path) => location.pathname === path;

  const navItems = [
    { path: '/admin/dashboard', icon: LayoutDashboard, label: t('admin.dashboard') },
    { path: '/admin/stats', icon: BarChart3, label: t('admin.analytics') },
    { path: '/admin/loyalty', icon: Crown, label: t('admin.loyalty') },
    { path: '/admin/settings', icon: Settings, label: t('admin.settings') },
    { path: '/admin/profile', icon: User, label: t('admin.profile') },
  ];

  return (
    <div className="bg-white border-b border-border">
      <div className="max-w-[1600px] mx-auto px-4 md:px-12 py-4 md:py-6">
        {/* Mobile: Logo + Title on top row */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          {/* Logo and Title */}
          <div className="flex items-center justify-between md:justify-start">
            <h1 className="text-xl md:text-3xl font-heading font-bold uppercase tracking-tighter">
              CEE<span className="text-primary">DD</span>
              <span className="text-text-muted text-sm md:text-lg ml-2 block md:inline">{title}</span>
            </h1>
            
            {/* Mobile-only controls */}
            <div className="flex items-center space-x-2 md:hidden">
              <button
                onClick={toggleLanguage}
                data-testid="admin-language-toggle-mobile"
                className="flex items-center px-2 py-2 bg-surface border border-border"
              >
                <Globe size={16} />
                <span className="font-bold text-xs ml-1">{i18n.language?.startsWith('en') ? 'TR' : 'EN'}</span>
              </button>
              <button
                onClick={handleLogout}
                data-testid="admin-logout-btn-mobile"
                className="flex items-center px-2 py-2 bg-red-500 text-white"
              >
                <LogOut size={16} />
              </button>
            </div>
          </div>
          
          {/* Navigation tabs - scrollable on mobile */}
          <div className="flex items-center overflow-x-auto pb-2 md:pb-0 -mx-4 px-4 md:mx-0 md:px-0">
            <div className="flex items-center space-x-2">
              {navItems.map(({ path, icon: Icon, label }) => (
                <Link
                  key={path}
                  to={path}
                  data-testid={`nav-${path.split('/').pop()}`}
                  className={`flex items-center space-x-1 md:space-x-2 px-2 md:px-3 py-2 border transition-all whitespace-nowrap ${
                    isActive(path)
                      ? 'bg-primary text-white border-primary'
                      : 'bg-surface border-border hover:border-primary'
                  }`}
                >
                  <Icon size={16} className="md:w-[18px] md:h-[18px]" />
                  <span className="text-xs md:text-sm">{label}</span>
                </Link>
              ))}
            </div>
          </div>
          
          {/* Desktop-only controls */}
          <div className="hidden md:flex items-center space-x-3">
            <button
              onClick={toggleLanguage}
              data-testid="admin-language-toggle"
              className="flex items-center space-x-2 px-3 py-2 bg-surface border border-border hover:border-primary transition-all"
            >
              <Globe size={18} />
              <span className="font-bold text-sm">{i18n.language?.startsWith('en') ? 'TR' : 'EN'}</span>
            </button>
            
            <button
              onClick={handleLogout}
              data-testid="admin-logout-btn"
              className="flex items-center space-x-2 px-4 py-2 bg-red-500 text-white hover:bg-red-600 transition-all"
            >
              <LogOut size={18} />
              <span>{t('admin.logout')}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminHeader;
