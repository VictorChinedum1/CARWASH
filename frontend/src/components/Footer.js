import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Facebook, Instagram, Twitter, Linkedin, Youtube } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Footer = () => {
  const { t } = useTranslation();
  const [settings, setSettings] = useState({
    contact: {
      phone: '+90 533 824 02 24',
      email: 'lefkosaotoyikama@gmail.com',
    },
    social_media: {
      facebook: '#',
      twitter: '#',
      instagram: '#',
      linkedin: '#',
      youtube: '#',
    },
  });

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await axios.get(`${API}/settings`);
        if (response.data) {
          setSettings(response.data);
        }
      } catch (error) {
        console.log('Using default footer settings');
      }
    };
    fetchSettings();
  }, []);

  const footerLinks = {
    [t('footer.aboutUs')]: [
      { name: t('footer.aboutUs'), path: '/about' },
      { name: t('nav.services'), path: '/services' },
      { name: t('footer.whyChooseUs'), path: '/about' },
    ],
    [t('footer.ourServices')]: [
      { name: t('services.exteriorWash'), path: '/services' },
      { name: t('services.interiorCleaning'), path: '/services' },
      { name: t('services.wheelTireCleaning'), path: '/services' },
      { name: t('services.waxProtection'), path: '/services' },
    ],
    [t('footer.contactUs')]: [
      { name: t('nav.contact'), path: '/contact' },
      { name: t('nav.booking'), path: '/booking' },
      { name: t('nav.gallery'), path: '/gallery' },
    ],
  };

  return (
    <footer className="bg-surface border-t border-border">
      {/* Contact Info Section */}
      <div className="border-b border-border">
        <div className="max-w-[1400px] mx-auto px-6 md:px-12 py-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="text-center">
              <p className="text-xs font-bold tracking-[0.2em] uppercase text-primary mb-4">{t('footer.whyChooseUs')}</p>
              <p className="text-text-muted text-lg mb-2">{settings.contact?.phone || '+90 533 824 02 24'}</p>
              <p className="text-text-muted text-lg">{settings.contact?.email || 'lefkosaotoyikama@gmail.com'}</p>
            </div>
            <div className="text-center">
              <p className="text-xs font-bold tracking-[0.2em] uppercase text-primary mb-4">{t('footer.workingHours')}</p>
              <p className="text-text-muted text-lg mb-2">{t('footer.monFri')}</p>
              <p className="text-text-muted text-lg">{t('footer.sunSat')}</p>
            </div>
            <div className="text-center">
              <p className="text-xs font-bold tracking-[0.2em] uppercase text-primary mb-4">{t('footer.ourAddress')}</p>
              <p className="text-text-muted text-lg mb-2">{t('footer.address1')}</p>
              <p className="text-text-muted text-lg">{t('footer.address2')}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Links */}
      <div className="max-w-[1400px] mx-auto px-6 md:px-12 py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
          {/* Brand Column */}
          <div className="md:col-span-4">
            <Link to="/" data-testid="footer-logo">
              <h2 className="text-4xl font-heading font-bold uppercase tracking-tighter mb-6">
                CEE<span className="text-primary">DD</span>
              </h2>
            </Link>
            <p className="text-text-muted leading-relaxed mb-6">
              {t('footer.description')}
            </p>
            <div className="flex space-x-4">
              <a href={settings.social_media?.facebook || '#'} data-testid="social-facebook" className="text-primary hover:text-primary-hover transition-colors">
                <Facebook size={20} />
              </a>
              <a href={settings.social_media?.twitter || '#'} data-testid="social-twitter" className="text-text-muted hover:text-primary transition-colors">
                <Twitter size={20} />
              </a>
              <a href={settings.social_media?.instagram || '#'} data-testid="social-instagram" className="text-text-muted hover:text-primary transition-colors">
                <Instagram size={20} />
              </a>
              <a href={settings.social_media?.linkedin || '#'} data-testid="social-linkedin" className="text-text-muted hover:text-primary transition-colors">
                <Linkedin size={20} />
              </a>
              <a href={settings.social_media?.youtube || '#'} data-testid="social-youtube" className="text-text-muted hover:text-primary transition-colors">
                <Youtube size={20} />
              </a>
            </div>
          </div>

          {/* Links Columns */}
          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title} className="md:col-span-2">
              <h3 className="text-lg font-heading font-bold uppercase tracking-tight mb-6">{title}</h3>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link.name}>
                    <Link
                      to={link.path}
                      data-testid={`footer-link-${link.name.toLowerCase().replace(/\s+/g, '-')}`}
                      className="text-text-muted hover:text-primary transition-colors text-sm uppercase tracking-widest"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-border">
        <div className="max-w-[1400px] mx-auto px-6 md:px-12 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center text-sm text-text-muted">
            <p>{t('footer.copyright')}</p>
            <p>{t('footer.designedBy')}</p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;