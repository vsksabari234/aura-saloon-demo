import { GENERATED_IMAGES } from '../config/salon';

interface HeroProps {
  onExploreServices: () => void;
  onBookExperience: () => void;
}

export function Hero(_props: HeroProps) {
  return (
    <section
      id="top"
      aria-label="Aura Unisex Signature Salon"
      className="relative flex min-h-[100svh] w-full items-center justify-center overflow-hidden bg-[#070707]"
    >
      {/* Existing dark cinematic salon background image */}
      <div className="absolute inset-0">
        <img
          src={GENERATED_IMAGES.hero}
          alt="Aura Salon matte black architectural interior with arched brass mirrors"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center grayscale-[28%] contrast-[1.08] brightness-[0.58] animate-hero-drift"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#070707]/85 via-[#070707]/35 to-[#070707]/60"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(7,7,7,0.52)_0%,rgba(7,7,7,0.18)_62%,rgba(7,7,7,0.68)_100%)]"
        />
      </div>

      {/* Centered brand identity lockup inspired by the client business card */}
      <div className="relative z-10 flex w-full max-w-[92vw] flex-col items-center justify-center px-4 text-center select-none">
        <h1 className="animate-reveal font-['Tangerine',cursive] font-bold text-[#F2EDE4] text-[clamp(7.5rem,25vw,19.5rem)] leading-[0.72] tracking-[0.02em] [text-shadow:0_14px_52px_rgba(0,0,0,0.78)]">
          Aura
        </h1>

        <div className="animate-reveal-delay-1 mt-5 sm:mt-6 flex flex-col items-center gap-2.5 sm:gap-3">
          <p className="font-['Cormorant_Garamond',Georgia,serif] text-[13px] sm:text-base md:text-lg font-semibold uppercase tracking-[0.28em] sm:tracking-[0.34em] text-[#F2EDE4] pl-[0.28em] sm:pl-[0.34em] [text-shadow:0_4px_20px_rgba(0,0,0,0.85)] whitespace-nowrap">
            Unisex Signature
          </p>

          {/* Delicate symmetrical ornamental divider matching business card */}
          <svg
            aria-hidden="true"
            viewBox="0 0 360 20"
            className="h-4 w-[min(78vw,340px)] text-[#F2EDE4]/85"
            fill="none"
          >
            <path
              d="M6 10H148"
              stroke="url(#auraLineLeft)"
              strokeWidth="1"
            />
            <path
              d="M354 10H212"
              stroke="url(#auraLineRight)"
              strokeWidth="1"
            />
            {/* Symmetrical filigree scroll motif */}
            <path
              d="M158 10C165 10 169 4 176 4C178.5 4 180 6.2 180 9C180 6.2 181.5 4 184 4C191 4 195 10 202 10"
              stroke="currentColor"
              strokeWidth="1.15"
              strokeLinecap="round"
            />
            <path
              d="M158 10C165 10 169 16 176 16C178.5 16 180 13.8 180 11C180 13.8 181.5 16 184 16C191 16 195 10 202 10"
              stroke="currentColor"
              strokeWidth="1.15"
              strokeLinecap="round"
            />
            <circle cx="180" cy="10" r="2" fill="#B8924A" />
            <circle cx="154.5" cy="10" r="1.2" fill="currentColor" />
            <circle cx="205.5" cy="10" r="1.2" fill="currentColor" />
            <defs>
              <linearGradient id="auraLineLeft" x1="6" y1="10" x2="148" y2="10" gradientUnits="userSpaceOnUse">
                <stop stopColor="#F2EDE4" stopOpacity="0" />
                <stop offset="0.35" stopColor="#F2EDE4" stopOpacity="0.65" />
                <stop offset="1" stopColor="#B8924A" stopOpacity="0.95" />
              </linearGradient>
              <linearGradient id="auraLineRight" x1="354" y1="10" x2="212" y2="10" gradientUnits="userSpaceOnUse">
                <stop stopColor="#F2EDE4" stopOpacity="0" />
                <stop offset="0.35" stopColor="#F2EDE4" stopOpacity="0.65" />
                <stop offset="1" stopColor="#B8924A" stopOpacity="0.95" />
              </linearGradient>
            </defs>
          </svg>

          {/* Ruled SALON subtitle matching business card */}
          <div className="flex w-[min(78vw,340px)] items-center justify-center gap-4 sm:gap-5">
            <span
              aria-hidden="true"
              className="h-px flex-1 bg-gradient-to-r from-transparent via-[#F2EDE4]/55 to-[#F2EDE4]/85"
            />
            <span className="font-['Cormorant_Garamond',Georgia,serif] text-sm sm:text-base md:text-lg font-semibold uppercase tracking-[0.42em] text-[#F2EDE4] pl-[0.42em] [text-shadow:0_4px_20px_rgba(0,0,0,0.85)]">
              Salon
            </span>
            <span
              aria-hidden="true"
              className="h-px flex-1 bg-gradient-to-l from-transparent via-[#F2EDE4]/55 to-[#F2EDE4]/85"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
