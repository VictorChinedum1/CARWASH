import { motion } from 'framer-motion';
import { Link, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Menu, X, Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { t, i18n } = useTranslation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: t('nav.home'), path: '/' },
    { name: t('nav.services'), path: '/services' },
    { name: t('nav.gallery'), path: '/gallery' },
    { name: t('nav.pricing'), path: '/pricing' },
    { name: t('nav.booking'), path: '/booking' },
    { name: t('nav.contact'), path: '/contact' },
    { name: t('nav.about'), path: '/about' },
  ];

  const toggleLanguage = () => {
    const currentLang = i18n.language?.startsWith('en') ? 'en' : 'tr';
    const newLang = currentLang === 'en' ? 'tr' : 'en';
    i18n.changeLanguage(newLang);
  };

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-white/95 backdrop-blur-xl border-b border-border shadow-sm'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-[1400px] mx-auto px-6 md:px-12">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center" data-testid="logo-link">
            <h1 className="text-3xl font-heading font-bold uppercase tracking-tighter text-text-main">
              CEE<span className="text-primary">DD</span>
            </h1>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                data-testid={`nav-${link.name.toLowerCase()}`}
                className={`text-sm font-bold uppercase tracking-widest transition-colors hover:text-primary ${
                  location.pathname === link.path ? 'text-primary' : 'text-text-muted'
                }`}
              >
                {link.name}
              </Link>
            ))}
          </div>

          {/* Controls */}
          <div className="hidden md:flex items-center space-x-4">
            {/* Language Toggle */}
            <button
              onClick={toggleLanguage}
              data-testid="language-toggle"
              className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-surface hover:bg-border transition-colors"
              title={i18n.language?.startsWith('en') ? 'Türkçe' : 'English'}
            >
              <Globe size={18} className="text-text-main" />
              <span className="text-sm font-bold text-text-main">
                {i18n.language?.startsWith('en') ? 'EN' : 'TR'}
              </span>
            </button>

            {/* CTA Button */}
            <Link
              to="/booking"
              data-testid="nav-book-now-btn"
              className="bg-primary text-white hover:bg-primary-hover px-6 py-3 font-bold tracking-wider uppercase text-sm transition-all shadow-lg hover:shadow-xl"
            >
              {t('nav.bookNow')}
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            data-testid="mobile-menu-toggle"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 text-text-main"
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="md:hidden bg-white/95 border-t border-border backdrop-blur-xl"
          data-testid="mobile-menu"
        >
          <div className="px-6 py-6 space-y-4">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                data-testid={`mobile-nav-${link.name.toLowerCase()}`}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`block text-sm font-bold uppercase tracking-widest transition-colors hover:text-primary ${
                  location.pathname === link.path ? 'text-primary' : 'text-text-muted'
                }`}
              >
                {link.name}
              </Link>
            ))}

            {/* Mobile Controls */}
            <div className="flex items-center justify-center pt-4 border-t border-border">
              <button
                onClick={toggleLanguage}
                data-testid="mobile-language-toggle"
                className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-surface text-sm font-bold"
              >
                <Globe size={18} />
                <span>{i18n.language?.startsWith('en') ? 'EN' : 'TR'}</span>
              </button>
            </div>

            <Link
              to="/booking"
              data-testid="mobile-book-now-btn"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block bg-primary text-white hover:bg-primary-hover px-6 py-3 font-bold tracking-wider uppercase text-sm text-center"
            >
              {t('nav.bookNow')}
            </Link>
          </div>
        </motion.div>
      )}
    </motion.nav>
  );
};

export default Navbar;