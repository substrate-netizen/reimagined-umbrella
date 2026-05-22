// Per-device specs used to compute fleet aggregates (VRAM provisioned, TDP)
// and to scale per-workload mock metrics. Kept in one place so the Overview
// dashboard, WorkloadDetail page, and scenario mocks all read the same numbers.

export const DEVICE_PROFILES = {
  H100: { vram: 80, tdp: 700, smClockBase: 1620, memClockBase: 2619, graphicsClockBase: 1980, videoClockBase: 1620 },
  A100: { vram: 80, tdp: 400, smClockBase: 1410, memClockBase: 1593, graphicsClockBase: 1410, videoClockBase: 1290 },
  L40S: { vram: 48, tdp: 350, smClockBase: 2520, memClockBase: 9000, graphicsClockBase: 2490, videoClockBase: 1860 },
  default: { vram: 24, tdp: 300, smClockBase: 1410, memClockBase: 1750, graphicsClockBase: 1500, videoClockBase: 1200 },
}

// Accepts either a free-form device label ("8× H100", "Bare metal") or a
// short kind ("h100", "a100", "bm").
export function profileFor(devicesOrKind = '') {
  const match = String(devicesOrKind).match(/H100|A100|L40S/i)
  return DEVICE_PROFILES[match?.[0]?.toUpperCase()] ?? DEVICE_PROFILES.default
}
