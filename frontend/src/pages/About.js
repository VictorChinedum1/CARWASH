import { motion } from 'framer-motion';
import { Target, Users, Award, Zap } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AnimatedSection from '@/components/AnimatedSection';

const About = () => {
  const { t } = useTranslation();

  const stats = [
    { icon: Users, number: '10K+', label: t('about.happyCustomers') },
    { icon: Award, number: '15+', label: t('about.yearsExperience') },
    { icon: Zap, number: '50K+', label: t('about.carsWashed') },
    { icon: Target, number: '98%', label: t('about.satisfactionRate') },
  ];

  const values = [
    {
      title: t('about.qualityService'),
      description: t('about.qualityDesc'),
    },
    {
      title: t('about.expertTeam'),
      description: t('about.expertDesc'),
    },
    {
      title: t('about.ecoFriendly'),
      description: t('about.ecoDesc'),
    },
    {
      title: t('about.customerFirst'),
      description: t('about.customerDesc'),
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Hero Section */}
      <section className="relative h-[60vh] flex items-center justify-center overflow-hidden" data-testid="about-hero">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/60 to-black z-10" />
          <img
            src="https://images.unsplash.com/photo-1622329821376-a19fd6002562?q=80&w=1200&auto=format&fit=crop"
            alt="About Hero"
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
            {t('about.label')}
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-6xl md:text-8xl font-heading font-bold tracking-tighter uppercase leading-[0.9] text-white"
          >
            {t('about.title')}
          </motion.h1>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-24 md:py-32" data-testid="about-story">
        <div className="max-w-[1400px] mx-auto px-6 md:px-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-24 items-center">
            <AnimatedSection>
              <div>
                <h2 className="text-4xl md:text-6xl font-heading font-bold tracking-tight uppercase leading-tight mb-6">
                  {t('about.storyTitle')}
                </h2>
                <p className="text-text-muted leading-relaxed mb-6">
                  {t('about.storyDesc1')}
                </p>
                <p className="text-text-muted leading-relaxed">
                  {t('about.storyDesc2')}
                </p>
              </div>
            </AnimatedSection>

            <AnimatedSection>
              <div className="relative h-96 md:h-[500px]">
                <img
                  src="https://images.unsplash.com/photo-1622329821376-a19fd6002562?q=80&w=800&auto=format&fit=crop"
                  alt="About Story"
                  className="w-full h-full object-cover border border-border"
                />
              </div>
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-24 bg-surface" data-testid="about-stats">
        <div className="max-w-[1400px] mx-auto px-6 md:px-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <AnimatedSection key={index}>
                  <div className="text-center" data-testid={`stat-${index}`}>
                    <div className="inline-flex items-center justify-center w-16 h-16 mb-4 bg-primary/10 border border-primary/20">
                      <Icon className="w-8 h-8 text-primary" />
                    </div>
                    <p className="text-5xl font-heading font-bold mb-2">{stat.number}</p>
                    <p className="text-text-muted text-sm uppercase tracking-wider">{stat.label}</p>
                  </div>
                </AnimatedSection>
              );
            })}
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-24 md:py-32" data-testid="about-values">
        <div className="max-w-[1400px] mx-auto px-6 md:px-12">
          <AnimatedSection>
            <div className="text-center mb-16">
              <p className="text-xs font-bold tracking-[0.2em] uppercase text-primary mb-6">{t('whyChooseUs.label')}</p>
              <h2 className="text-4xl md:text-6xl font-heading font-bold tracking-tight uppercase mb-6">{t('about.values')}</h2>
              <p className="text-text-muted text-lg max-w-2xl mx-auto">
                {t('about.valuesDesc')}
              </p>
            </div>
          </AnimatedSection>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {values.map((value, index) => (
              <AnimatedSection key={index}>
                <div
                  className="group relative overflow-hidden bg-surface border border-border p-10 hover:border-primary transition-all duration-300"
                  data-testid={`value-${index}`}
                >
                  <h3 className="text-2xl md:text-3xl font-heading font-semibold tracking-tight uppercase mb-4">
                    {value.title}
                  </h3>
                  <p className="text-text-muted leading-relaxed">{value.description}</p>
                  <div className="absolute bottom-0 left-0 w-full h-1 bg-primary transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />
                </div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-text-main relative overflow-hidden" data-testid="about-cta">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(14,165,233,0.1),transparent_70%)]" />
        <div className="max-w-[1400px] mx-auto px-6 md:px-12 text-center relative z-10">
          <AnimatedSection>
            <h2 className="text-4xl md:text-6xl font-heading font-bold tracking-tight uppercase mb-8 text-white">
              {t('about.experienceTitle')}
            </h2>
            <p className="text-white/80 text-lg mb-10 max-w-2xl mx-auto">
              {t('about.experienceDesc')}
            </p>
            <a
              href="/booking"
              data-testid="about-book-btn"
              className="inline-block bg-primary text-white hover:bg-primary-hover px-10 py-5 font-bold tracking-wider uppercase transition-all"
            >
              {t('about.bookAppointment')} →
            </a>
          </AnimatedSection>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default About;