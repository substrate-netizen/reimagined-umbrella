// Deterministic PRNG so mock time-series stay stable across reloads.
// Mulberry32 — small, fast, good enough for plots.
export function prng(seed) {
  let t = seed >>> 0
  return function rand() {
    t = (t + 0x6d2b79f5) | 0
    let r = Math.imul(t ^ (t >>> 15), 1 | t)
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}

export function hashStr(s) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

/**
 * Generate a smooth random walk series.
 *  - n: number of points
 *  - seed: any string or number (deterministic)
 *  - opts: { base, amplitude, drift, anomaly?: {atFraction, magnitude} }
 */
export function timeseries(n, seed, opts = {}) {
  const {
    base = 50,
    amplitude = 15,
    drift = 0,
    floor = 0,
    ceil = 100,
    anomaly,
  } = opts
  const rand = prng(typeof seed === 'string' ? hashStr(seed) : seed)
  const out = []
  let v = base
  for (let i = 0; i < n; i++) {
    v += (rand() - 0.5) * amplitude * 0.4 + drift
    let value = v
    if (anomaly && i / n >= anomaly.atFraction) {
      value += anomaly.magnitude
    }
    value = Math.max(floor, Math.min(ceil, value))
    out.push({ t: i, v: Number(value.toFixed(2)) })
  }
  return out
}
