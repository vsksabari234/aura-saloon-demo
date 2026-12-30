import { useState, useCallback, useEffect, lazy, Suspense } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { AboutSection } from './components/AboutSection';
import { ServicesSection } from './components/ServicesSection';
import { SignatureWorkSection } from './components/SignatureWorkSection';
import { ReferralSection } from './components/ReferralSection';
import { ExpertsSection } from './components/ExpertsSection';
import { BookingSection } from './components/BookingSection';
import { LocationSection } from './components/LocationSection';
import { Footer } from './components/Footer';
import { SALON_SERVICES } from './data/salonData';
import { isAdminRoute } from './utils/admin';
import { shouldSkipLoader } from './utils/loadingScreen';
import { LoadingScreen } from './components/LoadingScreen';

const AdminPortal = lazy(() => import('./pages/AdminPortal'));

function scrollToSection(id: string) {
  const target = document.getElementById(id);
  if (target) {
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function PublicSalonSite() {
  const [selectedServiceId, setSelectedServiceId] = useState<string>(SALON_SERVICES[0].id);
  const [selectedStylistId, setSelectedStylistId] = useState<string>('any');
  const [prefillNote, setPrefillNote] = useState<string>('');
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState<boolean>(false);
  const [showLoader, setShowLoader] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return !shouldSkipLoader({
      pathname: window.location.pathname,
      search: window.location.search,
    });
  });

  const handleLoaderComplete = useCallback(() => {
    setShowLoader(false);
  }, []);

  useEffect(() => {
    const onQuota = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  const handleBookService = useCallback((serviceId: string) => {
    setSelectedServiceId(serviceId);
    scrollToSection('book');
  }, []);

  const handleRequestLook = useCallback((serviceId: string, lookTitle: string) => {
    setSelectedServiceId(serviceId);
    setPrefillNote(`Interested in a look inspired by "${lookTitle}".`);
    scrollToSection('book');
  }, []);

  const handleEnquireStylist = useCallback((stylistId: string, serviceId: string) => {
    setSelectedStylistId(stylistId);
    setSelectedServiceId(serviceId);
    scrollToSection('book');
  }, []);

  const handleEnquireReferral = useCallback(() => {
    setPrefillNote(
      'Interested in the proposed Refer a Friend 10% off campaign (subject to salon approval).'
    );
    scrollToSection('book');
  }, []);

  const handlePrefillConsumed = useCallback(() => {
    setPrefillNote('');
  }, []);

  return (
    <div className="min-h-screen bg-[#070707] text-[#F2EDE4]">
      {showLoader && <LoadingScreen onComplete={handleLoaderComplete} />}

      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <Header onBookClick={() => scrollToSection('book')} />

      <main>
        <Hero
          onExploreServices={() => scrollToSection('services')}
          onBookExperience={() => scrollToSection('book')}
        />
        <AboutSection />
        <ServicesSection onBookService={handleBookService} />
        <SignatureWorkSection onRequestLook={handleRequestLook} />
        <ReferralSection onEnquireOffer={handleEnquireReferral} />
        <ExpertsSection onEnquireStylist={handleEnquireStylist} />
        <BookingSection
          selectedServiceId={selectedServiceId}
          selectedStylistId={selectedStylistId}
          prefillNote={prefillNote}
          onPrefillConsumed={handlePrefillConsumed}
        />
        <LocationSection onQuotaExceeded={() => setMapsQuotaExceeded(true)} />
      </main>

      <Footer />
    </div>
  );
}

export default function App() {
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );

  useEffect(() => {
    const handlePopState = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  if (isAdminRoute(pathname)) {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen bg-[#070707] text-[#F2EDE4] flex items-center justify-center">
            <p className="font-display text-2xl font-bold uppercase tracking-[0.14em]">
              AURA
            </p>
          </div>
        }
      >
        <AdminPortal />
      </Suspense>
    );
  }

  return <PublicSalonSite />;
}

