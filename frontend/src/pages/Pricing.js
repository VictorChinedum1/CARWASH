import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AnimatedSection from '@/components/AnimatedSection';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Pricing = () => {
  const { t } = useTranslation();
  const [prices, setPrices] = useState({ basic: 500, deluxe: 850, ultimate: 1250 });

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await axios.get(`${API}/settings`);
        if (response.data?.pricing) {
          setPrices(response.data.pricing);
        }
      } catch (error) {
        console.log('Using default pricing');
      }
    };
    fetchSettings();
  }, []);

  const packageData = [
    {
      id: 'basic',
      name: t('pricing.basic'),
      subtitle: t('pricing.basicSubtitle'),
      description: t('pricing.basicDesc'),
      features: [
        t('pricing.features.exteriorFoam'),
        t('pricing.features.handWash'),
        t('pricing.features.wheelTire'),
        t('pricing.features.exteriorDry'),
        t('pricing.features.lightPolish'),
        t('pricing.features.noInterior'),
      ],
    },
    {
      id: 'deluxe',
      name: t('pricing.deluxe'),
      subtitle: t('pricing.deluxeSubtitle'),
      description: t('pricing.deluxeDesc'),
      features: [
        t('pricing.features.exteriorFoam'),
        t('pricing.features.handWash'),
        t('pricing.features.wheelDeep'),
        t('pricing.features.interiorVacuum'),
        t('pricing.features.dashboard'),
        t('pricing.features.windows'),
      ],
    },
    {
      id: 'ultimate',
      name: t('pricing.ultimate'),
      subtitle: t('pricing.ultimateSubtitle'),
      description: t('pricing.ultimateDesc'),
      features: [
        t('pricing.features.everythingDeluxe'),
        t('pricing.features.seatVacuum'),
        t('pricing.features.doorPanels'),
        t('pricing.features.plasticLeather'),
        t('pricing.features.tireShine'),
        t('pricing.features.waxProtection'),
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Hero Section */}
      <section className="relative h-[60vh] flex items-center justify-center overflow-hidden" data-testid="pricing-hero">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/60 to-black z-10" />
          <img
            src="https://images.unsplash.com/photo-1552519507-da3b142c6e3d?q=80&w=1200&auto=format&fit=crop"
            alt="Pricing Hero"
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
            {t('pricing.label')}
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-6xl md:text-8xl font-heading font-bold tracking-tighter uppercase leading-[0.9] text-white"
          >
            {t('pricing.title')}
          </motion.h1>
        </div>
      </section>

      {/* Pricing Cards */}
      <section className="py-24 md:py-32" data-testid="pricing-cards">
        <div className="max-w-[1400px] mx-auto px-6 md:px-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {packageData.map((pkg, index) => (
              <AnimatedSection key={pkg.id}>
                <div
                  className="relative flex flex-col bg-surface border border-border p-8 h-full hover:border-primary transition-all duration-300 hover:shadow-lg group"
                  data-testid={`package-card-${index}`}
                >
                  <div className="absolute top-0 left-0 w-full h-1 bg-primary transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left" />
                  <div className="absolute bottom-0 right-0 w-1 h-full bg-primary transform scale-y-0 group-hover:scale-y-100 transition-transform duration-500 origin-bottom delay-200" />

                  <p className="text-xs font-bold tracking-[0.2em] uppercase text-primary mb-2">{pkg.name}</p>
                  <p className="text-sm font-semibold text-text-main mb-2">{pkg.subtitle}</p>
                  <div className="mb-4">
                    <span className="text-5xl font-heading font-bold">₺{prices[pkg.id]}</span>
                  </div>
                  <p className="text-sm text-text-muted mb-6 italic">{pkg.description}</p>
                  <ul className="space-y-3 mb-8 flex-1">
                    {pkg.features.map((feature, idx) => (
                      <li key={idx} className="text-text-muted text-sm flex items-start">
                        <span className={feature.includes('No') || feature.includes('yok') ? 'text-red-500 mr-2' : 'text-primary mr-2'}>{feature.includes('No') || feature.includes('yok') ? '✗' : '✓'}</span>
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <a
                    href="/booking"
                    data-testid={`package-book-btn-${index}`}
                    className="block bg-primary text-white hover:bg-primary-hover px-6 py-3 font-bold tracking-wider uppercase text-sm text-center transition-all"
                  >
                    {t('nav.bookNow')} →
                  </a>
                </div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* Features Comparison */}
      <section className="py-24 bg-surface" data-testid="pricing-features">
        <div className="max-w-[1400px] mx-auto px-6 md:px-12">
          <AnimatedSection>
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-6xl font-heading font-bold tracking-tight uppercase mb-6">
                {t('pricing.whatsIncluded')}
              </h2>
              <p className="text-text-muted text-lg max-w-2xl mx-auto">
                {t('pricing.allPackagesDesc')}
              </p>
            </div>
          </AnimatedSection>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { title: t('premiumProducts'), desc: t('premiumProductsDesc') },
              { title: t('expertTechnicians'), desc: t('expertTechniciansDesc') },
              { title: t('quickService'), desc: t('quickServiceDesc') },
            ].map((feature, index) => (
              <AnimatedSection key={index}>
                <div className="text-center p-8 bg-white border border-border hover:border-primary transition-all" data-testid={`feature-${index}`}>
                  <h3 className="text-2xl font-heading font-bold uppercase mb-4">{feature.title}</h3>
                  <p className="text-text-muted">{feature.desc}</p>
                </div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Pricing;