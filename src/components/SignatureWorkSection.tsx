import { useState, useEffect, useCallback } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { GALLERY_CATEGORIES, GALLERY_WORKS } from '../data/salonData';
import type { GalleryCategory } from '../types/salon';
import { filterGalleryByCategory } from '../utils/booking';

interface SignatureWorkSectionProps {
  onRequestLook: (serviceId: string, lookTitle: string) => void;
}

export function SignatureWorkSection({ onRequestLook }: SignatureWorkSectionProps) {
  const [activeCategory, setActiveCategory] = useState<GalleryCategory>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const visibleWorks = filterGalleryByCategory(GALLERY_WORKS, activeCategory);
  const currentItem = lightboxIndex !== null ? visibleWorks[lightboxIndex] ?? null : null;

  const showPrev = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev === null || visibleWorks.length === 0) return null;
      return (prev - 1 + visibleWorks.length) % visibleWorks.length;
    });
  }, [visibleWorks.length]);

  const showNext = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev === null || visibleWorks.length === 0) return null;
      return (prev + 1) % visibleWorks.length;
    });
  }, [visibleWorks.length]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLightboxIndex(null);
      if (event.key === 'ArrowLeft') showPrev();
      if (event.key === 'ArrowRight') showNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxIndex, showNext, showPrev]);

  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="bg-[#F2EDE4] text-[#0F0F0F] py-24 md:py-36"
    >
      <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
        <div className="flex flex-col justify-between gap-8 pb-12 lg:flex-row lg:items-end">
          <h2
            id="work-heading"
            className="font-display text-[clamp(2.6rem,5.4vw,4.5rem)] font-bold uppercase leading-[0.94] tracking-[-0.015em] text-[#0F0F0F]"
          >
            Signature Work
          </h2>

          <div
            role="tablist"
            aria-label="Filter signature work gallery"
            className="flex flex-wrap gap-2"
          >
            {GALLERY_CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => {
                    setActiveCategory(category);
                    setLightboxIndex(null);
                  }}
                  className={`px-4 py-2 text-xs font-bold uppercase tracking-[0.1em] transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                    isActive
                      ? 'bg-[#0F0F0F] border-[#0F0F0F] text-[#F2EDE4]'
                      : 'bg-transparent border-[#0F0F0F]/25 text-[#0F0F0F] hover:border-[#0F0F0F]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Asymmetric print-sheet contact grid */}
        <div
          data-testid="gallery-grid"
          className="grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3 md:gap-y-16"
        >
          {visibleWorks.map((item, idx) => (
            <figure
              key={item.id}
              className={`group flex flex-col border-b border-[#0F0F0F]/18 pb-5 ${
                activeCategory === 'All' && idx === 0 ? 'md:col-span-2 lg:col-span-2' : ''
              }`}
            >
              <button
                type="button"
                onClick={() => setLightboxIndex(idx)}
                aria-label={`Inspect ${item.title}`}
                className={`relative block w-full overflow-hidden bg-[#111111] text-left cursor-pointer ${
                  activeCategory === 'All' && idx === 0
                    ? 'aspect-[16/10] lg:aspect-[16/9]'
                    : 'aspect-[4/3]'
                }`}
              >
                <img
                  src={item.image}
                  alt={item.imageAlt}
                  referrerPolicy="no-referrer"
                  className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] contrast-[1.04] ${
                    item.imagePosition || 'object-center'
                  }`}
                />
              </button>

              <figcaption className="mt-5 flex items-center justify-between gap-4">
                <h3 className="font-display text-xl md:text-2xl font-bold uppercase tracking-[0.01em] text-[#0F0F0F]">
                  {item.title}
                </h3>
                <button
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  aria-label={`Open ${item.title}`}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-[#0F0F0F]/25 text-[#0F0F0F] transition-colors hover:bg-[#0F0F0F] hover:text-[#F2EDE4] cursor-pointer"
                >
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>

      {/* Keyboard-Accessible Lightbox */}
      {currentItem && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${currentItem.title} gallery viewer`}
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setLightboxIndex(null);
            }
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#070707]/95 p-4 md:p-8"
        >
          <div className="relative flex w-full max-w-5xl flex-col overflow-hidden border border-[#F2EDE4]/25 bg-[#0F0F0F] text-[#F2EDE4]">
            <div className="flex items-center justify-between border-b border-[#F2EDE4]/15 px-5 py-3.5 text-xs font-bold uppercase tracking-[0.14em]">
              <span className="tabular-nums">
                {String(lightboxIndex + 1).padStart(2, '0')} /{' '}
                {String(visibleWorks.length).padStart(2, '0')} · {currentItem.category}
              </span>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close gallery viewer"
                className="inline-flex h-9 w-9 items-center justify-center border border-[#F2EDE4]/30 text-[#F2EDE4] transition-colors hover:bg-[#F2EDE4] hover:text-[#070707] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="relative aspect-[16/10] w-full bg-[#070707]">
              <img
                src={currentItem.image}
                alt={currentItem.imageAlt}
                referrerPolicy="no-referrer"
                className={`h-full w-full object-cover ${
                  currentItem.imagePosition || 'object-center'
                }`}
              />
              {visibleWorks.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={showPrev}
                    aria-label="Previous gallery image"
                    className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center border border-[#F2EDE4]/35 bg-[#070707]/85 text-[#F2EDE4] transition-colors hover:bg-[#F2EDE4] hover:text-[#070707] cursor-pointer"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={showNext}
                    aria-label="Next gallery image"
                    className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center border border-[#F2EDE4]/35 bg-[#070707]/85 text-[#F2EDE4] transition-colors hover:bg-[#F2EDE4] hover:text-[#070707] cursor-pointer"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            <div className="flex flex-col justify-between gap-4 p-5 md:flex-row md:items-center md:p-6">
              <div>
                <h3 className="font-display text-2xl md:text-3xl font-bold uppercase text-[#F2EDE4]">
                  {currentItem.title}
                </h3>
                <p className="mt-1 text-sm text-[#CFC8BC]">{currentItem.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const { relatedServiceId, title } = currentItem;
                  setLightboxIndex(null);
                  onRequestLook(relatedServiceId, title);
                }}
                className="inline-flex items-center justify-center gap-2 bg-[#F2EDE4] px-6 py-3 text-xs font-bold uppercase tracking-[0.14em] text-[#070707] transition-colors hover:bg-[#B8924A] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Request Similar Look</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
