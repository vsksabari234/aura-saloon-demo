import {
  useState,
  useEffect,
  useRef,
  useCallback,
  type PointerEvent as ReactPointerEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type CSSProperties,
} from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Clock, X } from 'lucide-react';
import { SALON_SERVICES } from '../data/salonData';
import type { SalonService } from '../types/salon';
import {
  formatSlideNumber,
  getCircularOffset,
  resolveDragAction,
  wrapIndex,
} from '../utils/carousel';
import { TreatmentArtwork } from './TreatmentArtwork';

interface ServicesSectionProps {
  onBookService: (serviceId: string) => void;
}

export function ServicesSection({ onBookService }: ServicesSectionProps) {
  const total = SALON_SERVICES.length;
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedService, setSelectedService] = useState<SalonService | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragDeltaX, setDragDeltaX] = useState(0);
  const [isCompactViewport, setIsCompactViewport] = useState(false);

  const dialogRef = useRef<HTMLDialogElement>(null);
  const dragStartXRef = useRef<number | null>(null);
  const activePointerIdRef = useRef<number | null>(null);
  const didDragRef = useRef(false);

  const activeService = SALON_SERVICES[activeIndex];
  const progressPercent = ((activeIndex + 1) / total) * 100;

  useEffect(() => {
    const updateViewport = () => {
      setIsCompactViewport(window.innerWidth < 768);
    };
    updateViewport();
    window.addEventListener('resize', updateViewport, { passive: true });
    return () => window.removeEventListener('resize', updateViewport);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (selectedService) {
      if (!dialog.open) {
        dialog.showModal();
      }
      document.body.style.overflow = 'hidden';
    } else {
      if (dialog.open) {
        dialog.close();
      }
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [selectedService]);

  const goToIndex = useCallback(
    (nextIndex: number) => {
      setActiveIndex(wrapIndex(nextIndex, total));
    },
    [total]
  );

  const handlePrev = useCallback(() => {
    setActiveIndex((prev) => wrapIndex(prev - 1, total));
  }, [total]);

  const handleNext = useCallback(() => {
    setActiveIndex((prev) => wrapIndex(prev + 1, total));
  }, [total]);

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      handlePrev();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      handleNext();
    }
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    dragStartXRef.current = event.clientX;
    activePointerIdRef.current = event.pointerId;
    didDragRef.current = false;
    setIsDragging(true);
    setDragDeltaX(0);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== event.pointerId || dragStartXRef.current === null) {
      return;
    }
    const delta = event.clientX - dragStartXRef.current;
    if (Math.abs(delta) > 8) {
      didDragRef.current = true;
    }
    setDragDeltaX(delta);
  };

  const finishDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== event.pointerId || dragStartXRef.current === null) {
      return;
    }
    const delta = event.clientX - dragStartXRef.current;
    const action = resolveDragAction(delta, isCompactViewport ? 42 : 56);
    if (action === 'next') {
      handleNext();
    } else if (action === 'prev') {
      handlePrev();
    }

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    dragStartXRef.current = null;
    activePointerIdRef.current = null;
    setIsDragging(false);
    setDragDeltaX(0);
  };

  const getSlideStyle = (offset: number): CSSProperties => {
    const dragShift = isDragging ? Math.max(-140, Math.min(140, dragDeltaX * 0.42)) : 0;
    const transitionValue = isDragging
      ? 'none'
      : 'transform 680ms cubic-bezier(0.22, 1, 0.36, 1), opacity 600ms cubic-bezier(0.22, 1, 0.36, 1), filter 600ms cubic-bezier(0.22, 1, 0.36, 1), border-color 350ms ease';

    const sideShift = isCompactViewport ? 56 : 70;
    const farShift = isCompactViewport ? 96 : 126;

    if (offset === 0) {
      return {
        transform: `translate3d(${dragShift}px, 0, 0) scale(1) rotateY(${dragShift * -0.04}deg)`,
        opacity: 1,
        filter: 'blur(0px)',
        zIndex: 30,
        transition: transitionValue,
      };
    }

    if (offset === -1 || offset === 1) {
      const sign = offset < 0 ? -1 : 1;
      const rotate = sign * (isCompactViewport ? -10 : -14);
      return {
        transform: `translate3d(calc(${sign * sideShift}% + ${dragShift}px), 0, -140px) scale(${
          isCompactViewport ? 0.72 : 0.76
        }) rotateY(${rotate}deg)`,
        opacity: isCompactViewport ? 0.42 : 0.52,
        filter: 'blur(2px)',
        zIndex: 20,
        transition: transitionValue,
      };
    }

    if (offset === -2 || offset === 2) {
      const sign = offset < 0 ? -1 : 1;
      return {
        transform: `translate3d(calc(${sign * farShift}% + ${dragShift}px), 0, -280px) scale(0.55) rotateY(${
          sign * -22
        }deg)`,
        opacity: isCompactViewport ? 0 : 0.16,
        filter: 'blur(4.5px)',
        zIndex: 10,
        transition: transitionValue,
      };
    }

    return {
      transform: `translate3d(${offset < 0 ? '-145%' : '145%'}, 0, -360px) scale(0.48)`,
      opacity: 0,
      filter: 'blur(6px)',
      zIndex: 1,
      pointerEvents: 'none',
      transition: transitionValue,
    };
  };

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="relative overflow-hidden bg-[#070707] text-[#F2EDE4] py-20 md:py-24"
    >
      <div className="relative z-10 mx-auto max-w-[1440px] px-6 lg:px-10">
        <div className="text-center">
          <h2
            id="services-heading"
            className="font-display text-[clamp(2.6rem,5.4vw,4.5rem)] font-bold uppercase leading-[0.94] tracking-[-0.015em] text-[#F2EDE4]"
          >
            Our Services
          </h2>
          <span
            aria-hidden="true"
            className="mx-auto mt-5 block h-px w-16 bg-[#B8924A]"
          />
        </div>
      </div>

      {/* Center-Focused 3D Perspective Carousel Stage */}
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label="Aura Salon services 3D carousel"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        className={`relative mt-9 md:mt-11 w-full overflow-x-clip select-none touch-pan-y focus-visible:outline-none ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
        style={{ perspective: '1450px' }}
      >
        <div
          data-testid="services-carousel-stage"
          data-active-index={activeIndex}
          className="relative mx-auto flex h-[230px] sm:h-[285px] md:h-[330px] lg:h-[365px] w-full max-w-[1440px] items-center justify-center"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {SALON_SERVICES.map((service, index) => {
            const offset = getCircularOffset(index, activeIndex, total);
            const isCenter = offset === 0;
            const isSide = offset === -1 || offset === 1;
            const labelText = isCenter
              ? `${service.title} — active service, click to explore details`
              : `Focus ${service.title}`;

            return (
              <button
                key={service.id}
                type="button"
                aria-label={labelText}
                aria-current={isCenter ? 'true' : undefined}
                tabIndex={isCenter || isSide ? 0 : -1}
                onClick={() => {
                  if (didDragRef.current) {
                    didDragRef.current = false;
                    return;
                  }
                  if (isCenter) {
                    setSelectedService(service);
                  } else {
                    goToIndex(index);
                  }
                }}
                style={getSlideStyle(offset)}
                className={`absolute aspect-[4/3] w-[76vw] sm:w-[58vw] md:w-[44vw] max-w-[490px] overflow-hidden border bg-[#111111] text-left will-change-transform cursor-pointer ${
                  isCenter
                    ? 'border-[#F2EDE4]/85 shadow-[0_28px_68px_-22px_rgba(0,0,0,0.95)]'
                    : 'border-[#F2EDE4]/18 hover:border-[#F2EDE4]/50'
                }`}
              >
                {service.image ? (
                  <img
                    src={service.image}
                    alt={service.imageAlt || service.title}
                    draggable={false}
                    referrerPolicy="no-referrer"
                    className={`h-full w-full object-cover pointer-events-none contrast-[1.05] ${
                      service.id === 'bridal-makeup' || service.id === 'grooming'
                        ? 'object-top'
                        : 'object-center'
                    }`}
                  />
                ) : (
                  <div className="h-full w-full pointer-events-none">
                    <TreatmentArtwork />
                  </div>
                )}

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070707]/45 via-transparent to-transparent"
                />
              </button>
            );
          })}
        </div>

        {/* Crisp rectangular editorial arrow buttons */}
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Previous service"
          className="absolute left-5 top-1/2 z-40 hidden -translate-y-1/2 md:inline-flex h-12 w-12 items-center justify-center border border-[#F2EDE4]/35 bg-[#070707]/85 text-[#F2EDE4] transition-colors duration-150 hover:bg-[#F2EDE4] hover:text-[#070707] cursor-pointer"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={handleNext}
          aria-label="Next service"
          className="absolute right-5 top-1/2 z-40 hidden -translate-y-1/2 md:inline-flex h-12 w-12 items-center justify-center border border-[#F2EDE4]/35 bg-[#070707]/85 text-[#F2EDE4] transition-colors duration-150 hover:bg-[#F2EDE4] hover:text-[#070707] cursor-pointer"
        >
          <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Active Service Details DIRECTLY BELOW the Center Card */}
      <div className="relative z-10 mx-auto mt-7 md:mt-8 max-w-2xl px-6 text-center">
        <div key={activeService.id} className="animate-reveal">
          <h3 className="font-display text-3xl sm:text-[2.5rem] font-bold uppercase tracking-[0.01em] text-[#F2EDE4]">
            {activeService.title}
          </h3>

          <p className="mx-auto mt-2.5 max-w-xl text-balance text-sm md:text-[15px] leading-relaxed text-[#CFC8BC]">
            {activeService.shortDescription}
          </p>

          <p className="mt-3 flex items-center justify-center gap-3 text-sm font-medium text-[#B8924A] tabular-nums">
            <span>{activeService.demoPriceRange}</span>
            <span aria-hidden="true" className="text-[#F2EDE4]/25">·</span>
            <span className="inline-flex items-center gap-1.5 text-[#A8A195]">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {activeService.duration}
            </span>
          </p>

          <div className="mt-5 flex items-center justify-center gap-6">
            <button
              type="button"
              onClick={() => setSelectedService(activeService)}
              className="inline-flex items-center justify-center gap-2 bg-[#F2EDE4] px-8 py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-[#070707] transition-colors duration-150 hover:bg-[#B8924A] whitespace-nowrap cursor-pointer"
            >
              <span>Explore Service</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Crisp Progress Indicator & Mobile Arrows */}
        <div className="mt-7 flex items-center justify-center gap-5">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous service"
            className="inline-flex h-10 w-10 items-center justify-center border border-[#F2EDE4]/30 text-[#F2EDE4] transition-colors hover:bg-[#F2EDE4] hover:text-[#070707] md:hidden cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>

          <div className="flex items-center gap-4">
            <span
              data-testid="carousel-counter"
              className="font-display text-sm font-bold tracking-[0.12em] text-[#F2EDE4] tabular-nums"
            >
              {formatSlideNumber(activeIndex)}
            </span>

            <div className="relative h-[2px] w-32 sm:w-44 bg-[#F2EDE4]/18 overflow-hidden">
              <div
                aria-hidden="true"
                className="absolute inset-y-0 left-0 bg-[#B8924A] transition-all duration-500 ease-out"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <span className="font-display text-sm tracking-[0.12em] text-[#7A746A] tabular-nums">
              {formatSlideNumber(total - 1)}
            </span>
          </div>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Next service"
            className="inline-flex h-10 w-10 items-center justify-center border border-[#F2EDE4]/30 text-[#F2EDE4] transition-colors hover:bg-[#F2EDE4] hover:text-[#070707] md:hidden cursor-pointer"
          >
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Accessible Native Dialog for Service Details */}
      <dialog
        ref={dialogRef}
        aria-labelledby="service-dialog-title"
        onCancel={() => setSelectedService(null)}
        onClick={(event) => {
          if (event.target === dialogRef.current) {
            setSelectedService(null);
          }
        }}
        className="m-auto w-[min(92vw,760px)] max-h-[90vh] overflow-y-auto border border-[#F2EDE4]/30 bg-[#0F0F0F] p-0 text-[#F2EDE4] backdrop:bg-[#070707]/85 backdrop:backdrop-blur-sm"
      >
        {selectedService && (
          <div className="flex flex-col">
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#161616]">
              {selectedService.image ? (
                <img
                  src={selectedService.image}
                  alt={selectedService.imageAlt || selectedService.title}
                  referrerPolicy="no-referrer"
                  className={`h-full w-full object-cover ${
                    selectedService.id === 'bridal-makeup' || selectedService.id === 'grooming'
                      ? 'object-top'
                      : 'object-center'
                  }`}
                />
              ) : (
                <TreatmentArtwork />
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0F0F0F] via-transparent to-transparent"
              />
              <button
                type="button"
                onClick={() => setSelectedService(null)}
                aria-label="Close service details"
                className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center border border-[#F2EDE4]/40 bg-[#070707]/80 text-[#F2EDE4] transition-colors hover:bg-[#F2EDE4] hover:text-[#070707] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 md:p-10">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#B8924A] tabular-nums">
                {selectedService.index} · {selectedService.category} · {selectedService.duration}
              </p>
              <h3
                id="service-dialog-title"
                className="mt-2 font-display text-4xl font-bold uppercase text-[#F2EDE4]"
              >
                {selectedService.title}
              </h3>
              <p className="mt-4 text-sm md:text-base leading-relaxed text-[#CFC8BC]">
                {selectedService.fullDescription}
              </p>

              <div className="mt-8 grid grid-cols-1 gap-8 border-t border-[#F2EDE4]/18 pt-8 md:grid-cols-2">
                <div>
                  <h4 className="font-sans text-xs font-bold uppercase tracking-[0.14em] text-[#F2EDE4]">
                    Session Sequence
                  </h4>
                  <ol className="mt-4 space-y-2.5 text-sm text-[#CFC8BC]">
                    {selectedService.ritualSteps.map((step, i) => (
                      <li key={step} className="flex gap-3">
                        <span className="font-display font-bold text-[#B8924A] tabular-nums">
                          0{i + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div>
                  <h4 className="font-sans text-xs font-bold uppercase tracking-[0.14em] text-[#F2EDE4]">
                    Indicative Rates
                  </h4>
                  <dl className="mt-4 divide-y divide-[#F2EDE4]/12 text-sm">
                    {selectedService.pricingItems.map((item) => (
                      <div
                        key={item.label}
                        className="flex items-baseline justify-between gap-4 py-2.5"
                      >
                        <dt className="text-[#CFC8BC]">{item.label}</dt>
                        <dd className="font-semibold text-[#F2EDE4] tabular-nums shrink-0">
                          {item.demoPrice}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>

              <p className="mt-6 text-xs text-[#8E877C]">
                Final rates confirmed upon consultation.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedService(null)}
                  className="border border-[#F2EDE4]/30 px-6 py-3 text-xs font-bold uppercase tracking-[0.14em] text-[#F2EDE4] transition-colors hover:bg-[#F2EDE4]/10 cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const id = selectedService.id;
                    setSelectedService(null);
                    onBookService(id);
                  }}
                  className="inline-flex items-center justify-center gap-2 bg-[#F2EDE4] px-7 py-3 text-xs font-bold uppercase tracking-[0.14em] text-[#070707] transition-colors hover:bg-[#B8924A] cursor-pointer"
                >
                  <span>Book This Service</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
