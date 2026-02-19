import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AnimatedSection from '@/components/AnimatedSection';
import { useCurrency } from '@/context/CurrencyContext';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Home = () => {
  const { t } = useTranslation();
  const { getPrice, getCurrencySymbol } = useCurrency();
  const [currentGalleryIndex, setCurrentGalleryIndex] = useState(0);
  const [packages, setPackages] = useState([]);

  const galleryImages = [
    'https://images.unsplash.com/photo-1605218427306-6354db696faa?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1493238792015-1a35e5ef08cf?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1583121274602-3e2820c698d9?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?q=80&w=800&auto=format&fit=crop',
  ];

  const processSteps = [
    { number: '01.', title: t('process.booking'), description: t('process.bookingDesc') },
    { number: '02.', title: t('process.inspection'), description: t('process.inspectionDesc') },
    { number: '03.', title: t('process.valuation'), description: t('process.valuationDesc') },
    { number: '04.', title: t('process.completion'), description: t('process.completionDesc') },
  ];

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

  const nextGalleryImage = () => {
    setCurrentGalleryIndex((prev) => (prev + 1) % galleryImages.length);
  };

  const prevGalleryImage = () => {
    setCurrentGalleryIndex((prev) => (prev - 1 + galleryImages.length) % galleryImages.length);
  };

  const visibleImages = [
    galleryImages[(currentGalleryIndex - 1 + galleryImages.length) % galleryImages.length],
    galleryImages[currentGalleryIndex],
    galleryImages[(currentGalleryIndex + 1) % galleryImages.length],
  ];

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden" data-testid="hero-section">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-black/90 z-10" />
          <img
            src="https://images.unsplash.com/photo-1607860108855-64acf2078ed9?q=80&w=2000&auto=format&fit=crop"
            alt="Car Wash Hero"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="relative z-20 text-center max-w-4xl px-6">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-xs font-bold tracking-[0.2em] uppercase text-primary mb-6"
          >
            {t('hero.tagline')}
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-6xl md:text-8xl font-heading font-bold tracking-tighter uppercase leading-[0.9] mb-10 text-white"
            data-testid="hero-title"
          >
            {t('hero.title')}
          </motion.h1>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
          >
            <Link
              to="/about"
              data-testid="hero-learn-more-btn"
              className="inline-block bg-transparent border-2 border-white text-white hover:bg-white hover:text-text-main px-10 py-4 font-bold tracking-wider uppercase transition-all"
            >
              {t('hero.learnMore')} →
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="py-24 md:py-32" data-testid="why-choose-us-section">
        <div className="max-w-[1400px] mx-auto px-6 md:px-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-24 items-center">
            <AnimatedSection>
              <div>
                <p className="text-xs font-bold tracking-[0.2em] uppercase text-primary mb-6">{t('whyChooseUs.label')}</p>
                <h2 className="text-4xl md:text-6xl font-heading font-bold tracking-tight uppercase leading-tight mb-6">
                  {t('whyChooseUs.title')}
                </h2>
              </div>
            </AnimatedSection>

            <AnimatedSection>
              <div>
                <p className="text-text-muted leading-relaxed mb-8">
                  {t('whyChooseUs.description')}
                </p>
                <Link
                  to="/about"
                  data-testid="about-us-btn"
                  className="inline-block bg-primary text-white hover:bg-primary-hover px-8 py-4 font-bold tracking-wider uppercase transition-all"
                >
                  {t('whyChooseUs.aboutUs')} →
                </Link>
              </div>
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* Process Steps Section */}
      <section className="py-24 md:py-32 bg-surface" data-testid="process-section">
        <div className="max-w-[1400px] mx-auto px-6 md:px-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {processSteps.map((step, index) => (
              <AnimatedSection key={step.number}>
                <div className="group relative overflow-hidden bg-white border border-border p-8 hover:border-primary transition-all duration-300 h-full" data-testid={`process-step-${index + 1}`}>
                  <p className="text-primary text-2xl font-heading font-bold mb-4">{step.number}</p>
                  <h3 className="text-2xl font-heading font-semibold tracking-tight uppercase mb-4">{step.title}</h3>
                  <p className="text-text-muted text-sm leading-relaxed">{step.description}</p>
                </div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery Preview Section */}
      <section className="py-24 md:py-32 bg-text-main relative overflow-hidden" data-testid="gallery-section">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(14,165,233,0.1),transparent_50%)]" />
        <div className="max-w-[1400px] mx-auto px-6 md:px-12 relative z-10">
          <AnimatedSection>
            <div className="text-center mb-16">
              <p className="text-xs font-bold tracking-[0.2em] uppercase text-primary mb-6">{t('gallery.label')}</p>
              <h2 className="text-4xl md:text-6xl font-heading font-bold tracking-tight uppercase mb-8 text-white">{t('gallery.title')}</h2>
            </div>
          </AnimatedSection>

          <div className="relative">
            <div className="flex items-center justify-center gap-4 mb-12">
              <button
                onClick={prevGalleryImage}
                data-testid="gallery-prev-btn"
                className="p-4 border-2 border-white/20 hover:border-primary hover:bg-primary/10 transition-all text-white"
              >
                <ChevronLeft size={24} />
              </button>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 flex-1 max-w-5xl">
                {visibleImages.map((img, index) => (
                  <motion.div
                    key={`${currentGalleryIndex}-${index}`}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5 }}
                    className="relative h-80 overflow-hidden group"
                    data-testid={`gallery-image-${index}`}
                  >
                    <img
                      src={img}
                      alt={`Gallery ${index + 1}`}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  </motion.div>
                ))}
              </div>

              <button
                onClick={nextGalleryImage}
                data-testid="gallery-next-btn"
                className="p-4 border-2 border-white/20 hover:border-primary hover:bg-primary/10 transition-all text-white"
              >
                <ChevronRight size={24} />
              </button>
            </div>

            <div className="text-center">
              <Link
                to="/gallery"
                data-testid="browse-projects-btn"
                className="inline-block bg-primary text-white hover:bg-primary-hover px-10 py-5 font-bold tracking-wider uppercase transition-all"
              >
                {t('gallery.browse')} →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Preview Section */}
      <section className="py-24 md:py-32" data-testid="pricing-section">
        <div className="max-w-[1400px] mx-auto px-6 md:px-12">
          <AnimatedSection>
            <div className="text-center mb-16">
              <p className="text-xs font-bold tracking-[0.2em] uppercase text-primary mb-6">{t('pricing.label')}</p>
              <h2 className="text-4xl md:text-6xl font-heading font-bold tracking-tight uppercase">{t('pricing.title')}</h2>
            </div>
          </AnimatedSection>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {packageData.map((pkg, index) => (
              <AnimatedSection key={pkg.id}>
                <div className="relative flex flex-col bg-surface border border-border p-8 h-full hover:border-primary transition-all duration-300 hover:shadow-lg" data-testid={`pricing-card-${index}`}>
                  <p className="text-xs font-bold tracking-[0.2em] uppercase text-primary mb-4">{pkg.name}</p>
                  <p className="text-5xl font-heading font-bold mb-8">{getCurrencySymbol()}{getPrice(pkg.id)}</p>
                  <ul className="space-y-3 mb-8 flex-1">
                    {pkg.features.map((feature, idx) => (
                      <li key={idx} className="text-text-muted text-sm flex items-start">
                        <span className="text-primary mr-2">✓</span>
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Link
                    to="/booking"
                    data-testid={`book-now-btn-${index}`}
                    className="block bg-primary text-white hover:bg-primary-hover px-6 py-3 font-bold tracking-wider uppercase text-sm text-center transition-all"
                  >
                    {t('nav.bookNow')} →
                  </Link>
                </div>
              </AnimatedSection>
            ))}
          </div>

          <div className="text-center">
            <Link
              to="/pricing"
              data-testid="view-all-packages-btn"
              className="inline-block bg-transparent border-2 border-text-main text-text-main hover:bg-text-main hover:text-white px-10 py-4 font-bold tracking-wider uppercase transition-all"
            >
              {t('pricing.viewAll')}
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-24 md:py-32 bg-surface" data-testid="testimonials-section">
        <div className="max-w-[1400px] mx-auto px-6 md:px-12">
          <AnimatedSection>
            <div className="text-center mb-16">
              <p className="text-xs font-bold tracking-[0.2em] uppercase text-primary mb-6">{t('testimonials.label')}</p>
              <h2 className="text-4xl md:text-6xl font-heading font-bold tracking-tight uppercase">{t('testimonials.title')}</h2>
            </div>
          </AnimatedSection>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {['testimonial1', 'testimonial2', 'testimonial3'].map((key, index) => (
              <AnimatedSection key={key}>
                <div className="bg-white border border-border p-8 h-full hover:border-primary transition-all duration-300" data-testid={`testimonial-${index}`}>
                  <div className="flex mb-4">
                    {[...Array(5)].map((_, i) => (
                      <svg key={i} className="w-5 h-5 text-primary fill-current" viewBox="0 0 20 20">
                        <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
                      </svg>
                    ))}
                  </div>
                  <p className="text-text-muted leading-relaxed mb-6 italic">"{t(`testimonials.${key}.text`)}"</p>
                  <p className="font-bold text-text-main">— {t(`testimonials.${key}.name`)}</p>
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

export default Home;