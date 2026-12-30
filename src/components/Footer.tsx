import { SALON_CONFIG } from '../config/salon';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#070707] text-[#F2EDE4] border-t border-[#F2EDE4]/20">
      <div className="mx-auto max-w-[1440px] px-6 pt-20 pb-12 lg:px-10">
        {/* Bold Poster Footer Wordmark */}
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <a
            href="#top"
            className="font-display text-[clamp(4rem,13vw,11rem)] font-bold uppercase leading-[0.8] tracking-[-0.02em] text-[#F2EDE4] transition-colors hover:text-[#B8924A]"
          >
            {SALON_CONFIG.brandName}
          </a>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap gap-x-8 gap-y-3 pb-2 text-xs font-bold uppercase tracking-[0.14em] text-[#CFC8BC]"
          >
            <a href="#about" className="hover:text-[#F2EDE4] transition-colors">About</a>
            <a href="#services" className="hover:text-[#F2EDE4] transition-colors">Services</a>
            <a href="#work" className="hover:text-[#F2EDE4] transition-colors">Work</a>
            <a href="#experts" className="hover:text-[#F2EDE4] transition-colors">Experts</a>
            <a href="#book" className="hover:text-[#F2EDE4] transition-colors">Book</a>
            <a href="#location" className="hover:text-[#F2EDE4] transition-colors">Location</a>
          </nav>
        </div>

        <div className="mt-14 border-t border-[#F2EDE4]/15 pt-7 text-xs text-[#8E877C]">
          <p>
            © {currentYear} {SALON_CONFIG.fullBrandName}, {SALON_CONFIG.city},{' '}
            {SALON_CONFIG.region}. Concept preview — details and rates subject to confirmation.
          </p>
        </div>
      </div>
    </footer>
  );
}
