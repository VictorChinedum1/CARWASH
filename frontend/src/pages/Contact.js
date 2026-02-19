import { useState } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { toast } from 'sonner';
import { Mail, Phone, MapPin } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AnimatedSection from '@/components/AnimatedSection';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Contact = () => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await axios.post(`${API}/contacts`, formData);
      toast.success(t('contact.success'));
      setFormData({ name: '', email: '', subject: '', message: '' });
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error(t('contact.error'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const contactInfo = [
    {
      icon: Phone,
      title: t('contact.phone'),
      details: ['+90 533 824 02 24'],
    },
    {
      icon: Mail,
      title: t('contact.email'),
      details: ['lefkosaotoyikama@gmail.com'],
    },
    {
      icon: MapPin,
      title: t('contact.location'),
      details: ['\u015eehit Agah Top Sokak', 'Lefko\u015fa, North Cyprus'],
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Hero Section */}
      <section className="relative h-[60vh] flex items-center justify-center overflow-hidden" data-testid="contact-hero">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/60 to-black z-10" />
          <img
            src="https://images.unsplash.com/photo-1583121274602-3e2820c698d9?q=80&w=1200&auto=format&fit=crop"
            alt="Contact Hero"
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
            {t('contact.label')}
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-6xl md:text-8xl font-heading font-bold tracking-tighter uppercase leading-[0.9] text-white"
          >
            {t('contact.title')}
          </motion.h1>
        </div>
      </section>

      {/* Contact Info Cards */}
      <section className="py-24 bg-surface" data-testid="contact-info-section">
        <div className="max-w-[1400px] mx-auto px-6 md:px-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {contactInfo.map((info, index) => {
              const Icon = info.icon;
              return (
                <AnimatedSection key={index}>
                  <div
                    className="text-center p-8 bg-white border border-border hover:border-primary transition-all"
                    data-testid={`contact-info-${index}`}
                  >
                    <div className="inline-flex items-center justify-center w-16 h-16 mb-6 bg-primary/10 border border-primary/20">
                      <Icon className="w-8 h-8 text-primary" />
                    </div>
                    <h3 className="text-xl font-heading font-bold uppercase mb-4">{info.title}</h3>
                    {info.details.map((detail, idx) => (
                      <p key={idx} className="text-text-muted">
                        {detail}
                      </p>
                    ))}
                  </div>
                </AnimatedSection>
              );
            })}
          </div>
        </div>
      </section>

      {/* Contact Form */}
      <section className="py-24 md:py-32" data-testid="contact-form-section">
        <div className="max-w-3xl mx-auto px-6 md:px-12">
          <AnimatedSection>
            <div className="text-center mb-12">
              <h2 className="text-4xl md:text-6xl font-heading font-bold tracking-tight uppercase mb-6">
                {t('contact.sendMessage')}
              </h2>
              <p className="text-text-muted text-lg">
                {t('contact.messageDesc')}
              </p>
            </div>
          </AnimatedSection>

          <AnimatedSection>
            <div className="bg-surface border border-border p-8 md:p-12">
              <form onSubmit={handleSubmit} data-testid="contact-form">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div>
                    <label className="block text-sm font-bold uppercase tracking-wider mb-2" htmlFor="name">
                      {t('contact.yourName')} *
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      data-testid="contact-name-input"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      className="w-full bg-white border border-border text-text-main placeholder:text-text-muted focus:border-primary focus:ring-1 focus:ring-primary h-12 px-4 outline-none"
                      placeholder="John Doe"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold uppercase tracking-wider mb-2" htmlFor="email">
                      {t('contact.yourEmail')} *
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      data-testid="contact-email-input"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="w-full bg-white border border-border text-text-main placeholder:text-text-muted focus:border-primary focus:ring-1 focus:ring-primary h-12 px-4 outline-none"
                      placeholder="john@example.com"
                    />
                  </div>
                </div>

                <div className="mb-6">
                  <label className="block text-sm font-bold uppercase tracking-wider mb-2" htmlFor="subject">
                    {t('contact.subject')} *
                  </label>
                  <input
                    type="text"
                    id="subject"
                    name="subject"
                    data-testid="contact-subject-input"
                    value={formData.subject}
                    onChange={handleChange}
                    required
                    className="w-full bg-white border border-border text-text-main placeholder:text-text-muted focus:border-primary focus:ring-1 focus:ring-primary h-12 px-4 outline-none"
                    placeholder={t('contact.subjectPlaceholder')}
                  />
                </div>

                <div className="mb-8">
                  <label className="block text-sm font-bold uppercase tracking-wider mb-2" htmlFor="message">
                    {t('contact.message')} *
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    data-testid="contact-message-textarea"
                    value={formData.message}
                    onChange={handleChange}
                    required
                    rows={6}
                    className="w-full bg-white border border-border text-text-main placeholder:text-text-muted focus:border-primary focus:ring-1 focus:ring-primary p-4 outline-none resize-none"
                    placeholder={t('contact.messagePlaceholder')}
                  />
                </div>

                <button
                  type="submit"
                  data-testid="contact-submit-btn"
                  disabled={isSubmitting}
                  className="w-full bg-primary text-white hover:bg-primary-hover disabled:bg-primary/50 disabled:cursor-not-allowed py-4 font-bold tracking-wider uppercase transition-all"
                >
                  {isSubmitting ? t('contact.sending') : t('contact.send')} →
                </button>
              </form>
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* Google Maps Section */}
      <section className="h-96" data-testid="map-section">
        <iframe
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3253.4823086772657!2d33.362289315196!3d35.185052065475!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x14de177f9a3a6c85%3A0x6f1c7f9b4c7e0c7e!2zxZ5laGl0IEFnYWggVG9wIFNva2Fr!5e0!3m2!1sen!2s!4v1620000000000!5m2!1sen!2s"
          width="100%"
          height="100%"
          style={{ border: 0 }}
          allowFullScreen=""
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="w-full h-full"
          title="CEEDD Location"
        ></iframe>
      </section>

      <Footer />
    </div>
  );
};

export default Contact;