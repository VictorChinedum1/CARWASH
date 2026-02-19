import { useEffect, useRef } from 'react';
import '@/App.css';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Lenis from '@studio-freight/lenis';
import { Toaster } from '@/components/ui/sonner';
import { CurrencyProvider } from '@/context/CurrencyContext';
import './i18n';

// Pages
import Home from '@/pages/Home';
import Services from '@/pages/Services';
import Gallery from '@/pages/Gallery';
import Pricing from '@/pages/Pricing';
import Booking from '@/pages/Booking';
import Contact from '@/pages/Contact';
import About from '@/pages/About';
import AdminLogin from '@/pages/AdminLogin';
import AdminDashboard from '@/pages/AdminDashboard';
import AdminSettings from '@/pages/AdminSettings';
import AdminProfile from '@/pages/AdminProfile';
import AdminResetPassword from '@/pages/AdminResetPassword';
import AdminStats from '@/pages/AdminStats';
import AdminLoyalty from '@/pages/AdminLoyalty';

function App() {
  const lenisRef = useRef();

  useEffect(() => {
    // Initialize Lenis smooth scrolling
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1,
      smoothTouch: false,
      touchMultiplier: 2,
      infinite: false,
    });

    lenisRef.current = lenis;

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    return () => {
      lenis.destroy();
    };
  }, []);

  return (
    <CurrencyProvider>
      <div className="App">
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/services" element={<Services />} />
            <Route path="/gallery" element={<Gallery />} />
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/booking" element={<Booking />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/about" element={<About />} />
            <Route path="/admin" element={<AdminLogin />} />
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/settings" element={<AdminSettings />} />
            <Route path="/admin/profile" element={<AdminProfile />} />
            <Route path="/admin/reset-password" element={<AdminResetPassword />} />
            <Route path="/admin/stats" element={<AdminStats />} />
            <Route path="/admin/loyalty" element={<AdminLoyalty />} />
          </Routes>
        </BrowserRouter>
        <Toaster />
      </div>
    </CurrencyProvider>
  );
}

export default App;