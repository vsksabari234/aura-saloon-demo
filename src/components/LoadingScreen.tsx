import { useEffect, useRef } from 'react';
import { GENERATED_IMAGES } from '../config/salon';
import { evaluateSimpleLoader, shouldPreviewLoader } from '../utils/loadingScreen';

interface LoadingScreenProps {
  onComplete: () => void;
}

export function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const searchParams = new URLSearchParams(window.location.search);
    const preview = shouldPreviewLoader(window.location.search);
    const freeze = preview && searchParams.get('freeze') === '1';

    const assetFlags = {
      fontsReady: !('fonts' in document),
      heroImageReady: false,
      documentLoaded: document.readyState === 'complete',
    };
    let assetsReady = false;
    let readyAtMs: number | null = null;
    const startMs = performance.now();

    const syncReady = () => {
      if (
        !assetsReady &&
        assetFlags.fontsReady &&
        assetFlags.heroImageReady &&
        assetFlags.documentLoaded
      ) {
        assetsReady = true;
        readyAtMs = performance.now() - startMs;
      }
    };

    if ('fonts' in document) {
      document.fonts.ready
        .then(() => {
          assetFlags.fontsReady = true;
          syncReady();
        })
        .catch(() => {
          assetFlags.fontsReady = true;
          syncReady();
        });
    }

    const heroImg = new Image();
    heroImg.decoding = 'async';
    heroImg.onload = () => {
      assetFlags.heroImageReady = true;
      syncReady();
    };
    heroImg.onerror = () => {
      assetFlags.heroImageReady = true;
      syncReady();
    };
    heroImg.src = GENERATED_IMAGES.hero;
    if (heroImg.complete) {
      assetFlags.heroImageReady = true;
    }

    const handleWindowLoad = () => {
      assetFlags.documentLoaded = true;
      syncReady();
    };
    if (!assetFlags.documentLoaded) {
      window.addEventListener('load', handleWindowLoad, { once: true });
    }
    syncReady();

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    let disposed = false;
    let frameId = 0;

    const tick = () => {
      if (disposed) return;

      if (freeze) {
        if (overlayRef.current) {
          overlayRef.current.dataset.phase = 'loading';
          overlayRef.current.style.opacity = '1';
        }
        return;
      }

      const elapsedMs = performance.now() - startMs;
      const state = evaluateSimpleLoader({
        elapsedMs,
        assetsReady,
        readyAtMs,
        reducedMotion,
        preview,
      });

      if (overlayRef.current) {
        overlayRef.current.dataset.phase = state.phase;
        overlayRef.current.style.opacity = String(1 - state.exitProgress);
        if (state.phase === 'exiting') {
          overlayRef.current.style.pointerEvents = 'none';
        }
      }

      if (state.phase === 'done') {
        document.body.style.overflow = prevOverflow;
        onCompleteRef.current();
        return;
      }

      frameId = window.requestAnimationFrame(tick);
    };

    tick();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('load', handleWindowLoad);
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  return (
    <div
      ref={overlayRef}
      data-testid="aura-loading-screen"
      data-phase="loading"
      role="status"
      aria-live="polite"
      aria-label="Loading Aura Unisex Salon"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#070707] px-6 text-center select-none"
    >
      <div className="flex flex-col items-center justify-center gap-3">
        <p className="font-['Tangerine',cursive] font-bold text-[#F2EDE4] text-[clamp(6.5rem,22vw,16rem)] leading-[0.72] tracking-[0.02em]">
          Aura
        </p>
        <p className="font-['Cormorant_Garamond',Georgia,serif] text-[13px] sm:text-base md:text-lg font-semibold uppercase tracking-[0.34em] sm:tracking-[0.42em] text-[#B8924A] pl-[0.34em] sm:pl-[0.42em] whitespace-nowrap">
          Unisex Salon
        </p>
      </div>
    </div>
  );
}
