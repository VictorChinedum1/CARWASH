import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { toast } from 'sonner';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AnimatedSection from '@/components/AnimatedSection';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Booking = () => {
  const { t } = useTranslation();
  const [prices, setPrices] = useState({ basic: 500, deluxe: 850, ultimate: 1250 });
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    vehicle_type: 'regular',
    service_package: 'basic',
    date: '',
    time: '',
    additional_notes: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchPrices = async () => {
      try {
        const response = await axios.get(`${API}/settings`);
        if (response.data?.pricing) {
          setPrices(response.data.pricing);
        }
      } catch (error) {
        console.log('Using default pricing');
      }
    };
    fetchPrices();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await axios.post(`${API}/bookings`, formData);
      toast.success(t('booking.success'));
      setFormData({
        name: '',
        email: '',
        phone: '',
        vehicle_type: 'regular',
        service_package: 'basic',
        date: '',
        time: '',
        additional_notes: '',
      });
    } catch (error) {
      console.error('Error creating booking:', error);
      toast.error(t('booking.error'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Hero Section */}
      <section className="relative h-[60vh] flex items-center justify-center overflow-hidden" data-testid="booking-hero">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/60 to-black z-10" />
          <img
            src="https://images.unsplash.com/photo-1605218427306-6354db696faa?q=80&w=1200&auto=format&fit=crop"
            alt="Booking Hero"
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
            {t('booking.label')}
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-6xl md:text-8xl font-heading font-bold tracking-tighter uppercase leading-[0.9] text-white"
          >
            {t('booking.title')}
          </motion.h1>
        </div>
      </section>

      {/* Booking Form */}
      <section className="py-24 md:py-32" data-testid="booking-form-section">
        <div className="max-w-3xl mx-auto px-6 md:px-12">
          <AnimatedSection>
            <div className="bg-surface border border-border p-8 md:p-12">
              <h2 className="text-3xl md:text-4xl font-heading font-bold tracking-tight uppercase mb-8 text-center">
                {t('booking.scheduleTitle')}
              </h2>

              <form onSubmit={handleSubmit} data-testid="booking-form">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div>
                    <label className="block text-sm font-bold uppercase tracking-wider mb-2" htmlFor="name">
                      {t('booking.fullName')} *
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      data-testid="booking-name-input"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      className="w-full bg-white border border-border text-text-main placeholder:text-text-muted focus:border-primary focus:ring-1 focus:ring-primary h-12 px-4 outline-none"
                      placeholder="John Doe"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold uppercase tracking-wider mb-2" htmlFor="email">
                      {t('booking.email')} *
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      data-testid="booking-email-input"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="w-full bg-white border border-border text-text-main placeholder:text-text-muted focus:border-primary focus:ring-1 focus:ring-primary h-12 px-4 outline-none"
                      placeholder="john@example.com"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div>
                    <label className="block text-sm font-bold uppercase tracking-wider mb-2" htmlFor="phone">
                      {t('booking.phone')} *
                    </label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      data-testid="booking-phone-input"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                      className="w-full bg-white border border-border text-text-main placeholder:text-text-muted focus:border-primary focus:ring-1 focus:ring-primary h-12 px-4 outline-none"
                      placeholder="+90 555 123 4567"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold uppercase tracking-wider mb-2" htmlFor="vehicle_type">
                      {t('booking.vehicleType')} *
                    </label>
                    <select
                      id="vehicle_type"
                      name="vehicle_type"
                      data-testid="booking-vehicle-select"
                      value={formData.vehicle_type}
                      onChange={handleChange}
                      required
                      className="w-full bg-white border border-border text-text-main focus:border-primary focus:ring-1 focus:ring-primary h-12 px-4 outline-none"
                    >
                      <option value="regular">{t('booking.vehicles.regular')}</option>
                      <option value="suv">{t('booking.vehicles.suv')}</option>
                      <option value="truck">{t('booking.vehicles.truck')}</option>
                      <option value="van">{t('booking.vehicles.van')}</option>
                    </select>
                  </div>
                </div>

                <div className="mb-6">
                  <label className="block text-sm font-bold uppercase tracking-wider mb-2" htmlFor="service_package">
                    {t('booking.servicePackage')} *
                  </label>
                  <select
                    id="service_package"
                    name="service_package"
                    data-testid="booking-package-select"
                    value={formData.service_package}
                    onChange={handleChange}
                    required
                    className="w-full bg-white border border-border text-text-main focus:border-primary focus:ring-1 focus:ring-primary h-12 px-4 outline-none"
                  >
                    <option value="basic">{t('pricing.basic')} - ₺{prices.basic}</option>
                    <option value="deluxe">{t('pricing.deluxe')} - ₺{prices.deluxe}</option>
                    <option value="ultimate">{t('pricing.ultimate')} - ₺{prices.ultimate}</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div>
                    <label className="block text-sm font-bold uppercase tracking-wider mb-2" htmlFor="date">
                      {t('booking.preferredDate')} *
                    </label>
                    <input
                      type="date"
                      id="date"
                      name="date"
                      data-testid="booking-date-input"
                      value={formData.date}
                      onChange={handleChange}
                      required
                      className="w-full bg-white border border-border text-text-main focus:border-primary focus:ring-1 focus:ring-primary h-12 px-4 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold uppercase tracking-wider mb-2" htmlFor="time">
                      {t('booking.preferredTime')} *
                    </label>
                    <input
                      type="time"
                      id="time"
                      name="time"
                      data-testid="booking-time-input"
                      value={formData.time}
                      onChange={handleChange}
                      required
                      className="w-full bg-white border border-border text-text-main focus:border-primary focus:ring-1 focus:ring-primary h-12 px-4 outline-none"
                    />
                  </div>
                </div>

                <div className="mb-8">
                  <label className="block text-sm font-bold uppercase tracking-wider mb-2" htmlFor="additional_notes">
                    {t('booking.additionalNotes')}
                  </label>
                  <textarea
                    id="additional_notes"
                    name="additional_notes"
                    data-testid="booking-notes-textarea"
                    value={formData.additional_notes}
                    onChange={handleChange}
                    rows={4}
                    className="w-full bg-white border border-border text-text-main placeholder:text-text-muted focus:border-primary focus:ring-1 focus:ring-primary p-4 outline-none resize-none"
                    placeholder={t('booking.notesPlaceholder')}
                  />
                </div>

                <button
                  type="submit"
                  data-testid="booking-submit-btn"
                  disabled={isSubmitting}
                  className="w-full bg-primary text-white hover:bg-primary-hover disabled:bg-primary/50 disabled:cursor-not-allowed py-4 font-bold tracking-wider uppercase transition-all"
                >
                  {isSubmitting ? t('booking.submitting') : t('booking.submit')} →
                </button>
              </form>
            </div>
          </AnimatedSection>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Booking;