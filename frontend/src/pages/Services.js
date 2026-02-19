import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Droplet, Sparkles, Circle, Gem, Zap, Lightbulb } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AnimatedSection from '@/components/AnimatedSection';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const iconMap = {
  Droplet: Droplet,
  Sparkles: Sparkles,
  Circle: Circle,
  Gem: Gem,
  Zap: Zap,
  Lightbulb: Lightbulb,
};

const Services = () => {
  const { t } = useTranslation();
  const [services, setServices] = useState([]);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const response = await axios.get(`${API}/services`);
        setServices(response.data);
      } catch (error) {
        console.error('Error fetching services:', error);
      }
    };
    fetchServices();
  }, []);

  const servicesList = [
    { title: t('exterior Wash'), description: t('exteriorDesc'), icon: 'Droplet' },
    { title: t('interior Detailing'), description: t('interiorDesc'), icon: 'Sparkles' },
    { title: t('wheelTire Care'), description: t('wheelDesc'), icon: 'Circle' },
    { title: t('wax Polish'), description: t('waxDesc'), icon: 'Gem' },
    { title: t('engine Cleaning'), description: t('engineDesc'), icon: 'Zap' },
    { title: t('headlight polishing'), description: t('headlightDesc'), icon: 'Lightbulb' },
  ];

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Hero Section */}
      <section className="relative h-[60vh] flex items-center justify-center overflow-hidden" data-testid="services-hero">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/60 to-black z-10" />
          <img
            src="https://images.unsplash.com/photo-1601362840469-51e4d8d58785?q=80&w=1200&auto=format&fit=crop"
            alt="Services Hero"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="relative z-20 text-center max-w-4xl px-6">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-xs font-bold tracking-[0.2em] uppercase text-primary mb-6"
          >
            {t('services.label')}
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-6xl md:text-8xl font-heading font-bold tracking-tighter uppercase leading-[0.9] text-white"
          >
            {t('services.title')}
          </motion.h1>
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-24 md:py-32" data-testid="services-grid">
        <div className="max-w-[1400px] mx-auto px-6 md:px-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {servicesList.map((service, index) => {
              const Icon = iconMap[service.icon] || Droplet;
              return (
                <AnimatedSection key={index}>
                  <div
                    className="group relative overflow-hidden bg-surface border border-border p-10 hover:border-primary transition-all duration-300 h-full"
                    data-testid={`service-card-${index}`}
                  >
                    <div className="mb-6">
                      <Icon className="w-12 h-12 text-primary" />
                    </div>
                    <h3 className="text-2xl md:text-3xl font-heading font-semibold tracking-tight uppercase mb-4">
                      {service.title}
                    </h3>
                    <p className="text-text-muted leading-relaxed">{service.description}</p>
                    <div className="absolute bottom-0 left-0 w-full h-1 bg-primary transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />
                  </div>
                </AnimatedSection>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-surface" data-testid="services-cta">
        <div className="max-w-[1400px] mx-auto px-6 md:px-12 text-center">
          <AnimatedSection>
            <h2 className="text-4xl md:text-6xl font-heading font-bold tracking-tight uppercase mb-8">
              {t('services.readyToStart')}
            </h2>
            <p className="text-text-muted text-lg mb-10 max-w-2xl mx-auto">
              {t('services.readyDesc')}
            </p>
            <a
              href="/booking"
              data-testid="services-book-btn"
              className="inline-block bg-primary text-white hover:bg-primary-hover px-10 py-5 font-bold tracking-wider uppercase transition-all"
            >
              {t('nav.bookNow')} →
            </a>
          </AnimatedSection>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Services;