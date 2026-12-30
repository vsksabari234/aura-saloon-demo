import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { SALON_CONFIG } from '../config/salon';

interface HeaderProps {
  onBookClick: () => void;
}

const NAV_LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Services', href: '#services' },
  { label: 'Work', href: '#work' },
  { label: 'Experts', href: '#experts' },
  { label: 'Location', href: '#location' },
];

export function Header({ onBookClick }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-200 ${
          scrolled
            ? 'bg-[#070707]/95 backdrop-blur-sm border-b border-[#F2EDE4]/18'
            : 'bg-gradient-to-b from-[#070707]/85 to-transparent border-b border-transparent'
        }`}
      >
        <div className="mx-auto flex h-16 md:h-[72px] max-w-[1440px] items-center justify-between gap-8 px-6 lg:px-10">
          {/* Zone 1: Single crisp condensed wordmark */}
          <a
            href="#top"
            className="font-display text-2xl md:text-[1.75rem] font-bold tracking-[0.14em] text-[#F2EDE4] whitespace-nowrap shrink-0 transition-colors hover:text-[#B8924A]"
            aria-label="Aura Salon Home"
          >
            {SALON_CONFIG.brandName}
          </a>

          {/* Zone 2: 5 concise single-line links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-8"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="relative py-1 text-xs font-semibold tracking-[0.12em] uppercase text-[#F2EDE4]/85 transition-colors hover:text-[#F2EDE4] whitespace-nowrap shrink-0 after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-0 after:bg-[#B8924A] after:transition-all after:duration-200 hover:after:w-full"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onBookClick}
              className="hidden sm:inline-flex items-center justify-center bg-[#F2EDE4] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-[#070707] transition-colors duration-150 hover:bg-[#B8924A] hover:text-[#070707] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Book Now
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="inline-flex h-11 w-11 items-center justify-center border border-[#F2EDE4]/30 text-[#F2EDE4] md:hidden cursor-pointer hover:bg-[#F2EDE4] hover:text-[#070707] transition-colors"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Full-Screen Editorial Drawer */}
      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#070707] px-6 py-6 md:hidden"
        >
          <div className="flex items-center justify-between border-b border-[#F2EDE4]/20 pb-4">
            <a
              href="#top"
              onClick={() => setMobileOpen(false)}
              className="font-display text-2xl font-bold tracking-[0.14em] text-[#F2EDE4]"
            >
              {SALON_CONFIG.brandName}
            </a>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
              className="inline-flex h-11 w-11 items-center justify-center border border-[#F2EDE4]/30 text-[#F2EDE4] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav aria-label="Mobile navigation links" className="flex flex-col py-6">
            {NAV_LINKS.map((link, idx) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="flex items-baseline justify-between border-b border-[#F2EDE4]/15 py-4 font-display text-4xl font-semibold uppercase tracking-[0.02em] text-[#F2EDE4] transition-colors hover:text-[#B8924A]"
              >
                <span>{link.label}</span>
                <span className="font-sans text-xs font-medium text-[#B8924A] tabular-nums">
                  0{idx + 1}
                </span>
              </a>
            ))}
          </nav>

          <div className="space-y-3">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onBookClick();
              }}
              className="w-full bg-[#F2EDE4] px-6 py-4 text-xs font-bold uppercase tracking-[0.14em] text-[#070707] cursor-pointer"
            >
              Book Your Experience
            </button>
            <p className="text-center text-xs text-[#9C9589]">
              {SALON_CONFIG.fullBrandName} · {SALON_CONFIG.city}, Tamil Nadu
            </p>
          </div>
        </div>
      )}
    </>
  );
}
