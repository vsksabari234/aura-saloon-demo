import { useEffect, useRef, useState } from 'react';
import { Gem, HeartHandshake, Scissors, Sparkles, type LucideIcon } from 'lucide-react';

interface FeatureItem {
  number: string;
  title: string;
  description: string;
  Icon: LucideIcon;
}

const FEATURES: FeatureItem[] = [
  {
    number: '01',
    title: 'Expert Stylists',
    description: 'Professional styling with attention to detail.',
    Icon: Scissors,
  },
  {
    number: '02',
    title: 'Personalised Care',
    description: 'Services tailored to individual preferences.',
    Icon: Sparkles,
  },
  {
    number: '03',
    title: 'Premium Experience',
    description: 'A refined and welcoming salon experience.',
    Icon: Gem,
  },
  {
    number: '04',
    title: 'Customer First',
    description: 'Your comfort and satisfaction matter.',
    Icon: HeartHandshake,
  },
];

export function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="about"
      aria-labelledby="why-aura-heading"
      className="scroll-mt-20 bg-[#F2EDE4] text-[#0F0F0F] py-24 md:py-32 lg:py-36"
    >
      <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
        {/* Centered Editorial Heading */}
        <div
          className={`mx-auto max-w-3xl text-center transition-[opacity,transform] duration-700 ease-out ${
            visible ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0'
          }`}
        >
          <h2
            id="why-aura-heading"
            className="font-display text-[clamp(2.8rem,6.5vw,5.4rem)] font-bold uppercase leading-[0.92] tracking-[-0.015em] text-[#0F0F0F]"
          >
            Why Choose Aura?
          </h2>

          <span
            aria-hidden="true"
            className="mx-auto mt-6 mb-6 block h-px w-20 bg-[#B8924A]"
          />

          <p className="text-base md:text-lg font-normal leading-relaxed text-[#3A3630] text-balance">
            More than a salon. An experience crafted around you.
          </p>
        </div>

        {/* Four Minimal Editorial Feature Columns */}
        <div className="mt-16 md:mt-24 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-[#0F0F0F]/20">
          {FEATURES.map(({ number, title, description, Icon }, index) => (
            <article
              key={number}
              className={`group flex flex-col justify-between border-b border-[#0F0F0F]/20 px-2 py-10 sm:px-7 md:py-12 lg:border-b-0 lg:px-8 transition-[opacity,transform] duration-700 ease-out ${
                index > 0 ? 'lg:border-l lg:border-[#0F0F0F]/15' : ''
              } ${
                index % 2 === 1 ? 'sm:border-l sm:border-[#0F0F0F]/15' : ''
              } ${
                visible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
              }`}
              style={{
                transitionDelay: visible ? `${120 + index * 90}ms` : '0ms',
              }}
            >
              <div>
                <div className="flex items-center justify-between gap-4">
                  <span className="font-display text-sm font-semibold tracking-[0.16em] text-[#9A7432] tabular-nums">
                    {number}
                  </span>
                  <Icon
                    className="h-5 w-5 text-[#9A7432] transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:text-[#0F0F0F]"
                    strokeWidth={1.35}
                    aria-hidden="true"
                  />
                </div>

                <h3 className="mt-10 font-display text-2xl md:text-[1.65rem] font-bold uppercase leading-[1.06] tracking-[0.02em] text-[#0F0F0F]">
                  {title}
                </h3>

                <p className="mt-3.5 text-sm md:text-[15px] leading-relaxed text-[#423E38] text-balance">
                  {description}
                </p>
              </div>

              <span
                aria-hidden="true"
                className="mt-7 block h-px w-8 bg-[#B8924A]/60 transition-[width,background-color] duration-300 ease-out group-hover:w-16 group-hover:bg-[#0F0F0F]"
              />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
