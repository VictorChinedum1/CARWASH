import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AnimatedSection from '@/components/AnimatedSection';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Gallery = () => {
  const { t } = useTranslation();
  const [filter, setFilter] = useState('all');
  const [galleryImages, setGalleryImages] = useState([]);

  useEffect(() => {
    const fetchGallery = async () => {
      try {
        const response = await axios.get(`${API}/gallery`);
        if (response.data) {
          // Only show user-uploaded images, no placeholder images
          setGalleryImages(response.data);
        }
      } catch (error) {
        console.log('No gallery images available');
      }
    };
    fetchGallery();
  }, []);

  const getImageUrl = (url) => {
    if (url.startsWith('http')) return url;
    if (url.startsWith('/uploads/')) {
      return `${BACKEND_URL}/api${url}`;
    }
    return `${BACKEND_URL}${url}`;
  };

  const filters = [
    { id: 'all', label: t('gallery.all') },
    { id: 'exterior', label: t('gallery.exterior') },
    { id: 'interior', label: t('gallery.interior') },
    { id: 'detailing', label: t('gallery.detailing') },
  ];

  const filteredImages = filter === 'all' ? galleryImages : galleryImages.filter((img) => img.category === filter);

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Hero Section */}
      <section className="relative h-[60vh] flex items-center justify-center overflow-hidden" data-testid="gallery-hero">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/60 to-black z-10" />
          <img
            src="https://images.unsplash.com/photo-1607860108855-64acf2078ed9?q=80&w=2000&auto=format&fit=crop"
            alt="Gallery Hero"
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
            {t('gallery.label')}
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-6xl md:text-8xl font-heading font-bold tracking-tighter uppercase leading-[0.9] text-white"
          >
            {t('gallery.title')}
          </motion.h1>
        </div>
      </section>

      {/* Filter Buttons */}
      <section className="py-12 border-b border-border" data-testid="gallery-filters">
        <div className="max-w-[1400px] mx-auto px-6 md:px-12">
          <div className="flex flex-wrap justify-center gap-4">
            {filters.map((f) => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
                data-testid={`filter-${f.id}`}
                className={`px-8 py-3 font-bold tracking-wider uppercase text-sm transition-all ${
                  filter === f.id
                    ? 'bg-primary text-white shadow-lg'
                    : 'bg-surface border border-border text-text-muted hover:border-primary'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery Grid */}
      <section className="py-24 md:py-32" data-testid="gallery-grid">
        <div className="max-w-[1400px] mx-auto px-6 md:px-12">
          {filteredImages.length === 0 ? (
            <div className="text-center py-16" data-testid="gallery-empty">
              <p className="text-2xl font-heading font-bold text-text-muted mb-4">No images yet</p>
              <p className="text-text-muted">Check back soon for our latest work!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {filteredImages.map((image, index) => (
                <AnimatedSection key={image.id}>
                  <motion.div
                    layout
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5 }}
                    className="relative h-96 overflow-hidden group cursor-pointer border border-border"
                    data-testid={`gallery-item-${index}`}
                  >
                    <img
                      src={getImageUrl(image.url)}
                      alt={`Gallery ${image.id}`}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-8">
                      <p className="text-white font-heading text-2xl uppercase tracking-tight">
                        {image.category === 'exterior' && t('gallery.exterior')}
                        {image.category === 'interior' && t('gallery.interior')}
                        {image.category === 'detailing' && t('gallery.detailing')}
                      </p>
                    </div>
                  </motion.div>
                </AnimatedSection>
              ))}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Gallery;