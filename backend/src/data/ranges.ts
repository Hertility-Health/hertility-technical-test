// dictionary with hormone ranges mapped to min and max + 'export' so other files can use.
export const HORMONE_RANGES: Record<string, { min: number; max: number }> = {
  AMH: { min: 7.14, max: 95 },
  FT4: { min: 12, max: 22 },
  PROL: { min: 102, max: 496 },
  OEST: { min: 45, max: 854 },
  FSH: { min: 6, max: 12.5 },
  LH: { min: 2.4, max: 12.6 },
  TEST: { min: 0.5, max: 2 },
  SHBG: { min: 32.4, max: 128 },
};