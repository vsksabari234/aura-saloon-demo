export type LoaderPhase = 'loading' | 'exiting' | 'done';

export const SIMPLE_LOADER_TIMING = {
  previewHoldMs: 1200,
  hardTimeoutMs: 2400,
  exitFadeMs: 420,
  reducedFadeMs: 220,
} as const;

export interface SimpleLoaderInput {
  elapsedMs: number;
  assetsReady: boolean;
  readyAtMs: number | null;
  reducedMotion: boolean;
  preview?: boolean;
}

export interface SimpleLoaderState {
  phase: LoaderPhase;
  exitProgress: number;
}

function clamp01(value: number): number {
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

function easeOutCubic(t: number): number {
  const u = clamp01(t);
  return 1 - Math.pow(1 - u, 3);
}

export function shouldSkipLoader(params: { pathname: string; search: string }): boolean {
  const normalizedPath = params.pathname.toLowerCase().replace(/\/+$/, '') || '/';
  if (normalizedPath === '/admin' || normalizedPath.startsWith('/admin/')) {
    return true;
  }
  const searchParams = new URLSearchParams(params.search);
  return searchParams.get('autostart') === '1';
}

export function shouldPreviewLoader(search: string): boolean {
  const searchParams = new URLSearchParams(search);
  return searchParams.get('loader') === 'preview';
}

export function evaluateSimpleLoader(input: SimpleLoaderInput): SimpleLoaderState {
  const { elapsedMs, assetsReady, readyAtMs, reducedMotion, preview = false } = input;
  const timedOut = elapsedMs >= SIMPLE_LOADER_TIMING.hardTimeoutMs;

  if (preview && elapsedMs < SIMPLE_LOADER_TIMING.previewHoldMs && !timedOut) {
    return { phase: 'loading', exitProgress: 0 };
  }

  const canExit = preview
    ? elapsedMs >= SIMPLE_LOADER_TIMING.previewHoldMs || timedOut
    : assetsReady || timedOut;

  if (!canExit) {
    return { phase: 'loading', exitProgress: 0 };
  }

  const fadeMs = reducedMotion
    ? SIMPLE_LOADER_TIMING.reducedFadeMs
    : SIMPLE_LOADER_TIMING.exitFadeMs;

  const exitAnchor = preview
    ? Math.max(SIMPLE_LOADER_TIMING.previewHoldMs, readyAtMs ?? elapsedMs)
    : timedOut && readyAtMs === null
      ? SIMPLE_LOADER_TIMING.hardTimeoutMs
      : (readyAtMs ?? elapsedMs);

  const exitElapsed = Math.max(0, elapsedMs - exitAnchor);
  const exitProgress = easeOutCubic(exitElapsed / fadeMs);

  return {
    phase: exitElapsed >= fadeMs ? 'done' : 'exiting',
    exitProgress,
  };
}
