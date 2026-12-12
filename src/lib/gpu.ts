import { getGPUTier } from 'detect-gpu';

/**
 * Quality tier (system-designs.md §6):
 * 3 high · 2 mid · 1 low · 0 none (no WebGL / blocklisted / save-data / reduced motion → static posters)
 */
export type Tier = 0 | 1 | 2 | 3;

let cached: Promise<Tier> | null = null;

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

export function detectTier(): Promise<Tier> {
  if (cached) return cached;
  cached = (async () => {
    const forced = new URLSearchParams(location.search).get('tier');
    if (forced !== null && /^[0-3]$/.test(forced)) return Number(forced) as Tier;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 0;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (conn?.saveData) return 0;
    if (!hasWebGL()) return 0;
    try {
      const gpu = await Promise.race([
        getGPUTier({ benchmarksURL: '/benchmarks' }),
        new Promise<null>((r) => setTimeout(() => r(null), 2500)),
      ]);
      if (!gpu) return 2;
      if (gpu.type === 'BLOCKLISTED' || gpu.type === 'WEBGL_UNSUPPORTED') return 0;
      let t = Math.max(1, gpu.tier) as Tier;
      if (gpu.isMobile && t > 2) t = 2;
      return t;
    } catch {
      return 2;
    }
  })();
  return cached;
}
