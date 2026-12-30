export function wrapIndex(index: number, total: number): number {
  if (total <= 0) return 0;
  return ((index % total) + total) % total;
}

/**
 * Computes the shortest signed circular offset of `index` relative to `activeIndex`.
 * For total = 6 and activeIndex = 0:
 *   index 0 -> 0 (center)
 *   index 1 -> 1 (right)
 *   index 2 -> 2 (far right)
 *   index 3 -> 3 (back)
 *   index 4 -> -2 (far left)
 *   index 5 -> -1 (left)
 */
export function getCircularOffset(index: number, activeIndex: number, total: number): number {
  if (total <= 0) return 0;
  const raw = wrapIndex(index - activeIndex, total);
  if (raw > total / 2) {
    return raw - total;
  }
  return raw;
}

export function resolveDragAction(deltaX: number, thresholdPx = 52): 'prev' | 'next' | null {
  if (Math.abs(deltaX) < thresholdPx) {
    return null;
  }
  return deltaX < 0 ? 'next' : 'prev';
}

export function formatSlideNumber(index: number): string {
  return String(index + 1).padStart(2, '0');
}
