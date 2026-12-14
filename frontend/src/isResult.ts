import type { HormoneCode, HormoneResult, OutOfRangeResult, Result } from '../../shared/results'

const codes = {
  AMH: true, FT4: true, PROL: true, OEST: true, FSH: true, LH: true, TEST: true, SHBG: true,
} satisfies Record<HormoneCode, true>

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isMeasurement(item: unknown): item is HormoneResult & Record<string, unknown> {
  return isRecord(item) && typeof item.code === 'string' &&
    typeof item.units === 'string' && Number.isFinite(item.value)
}

function isFinding(item: unknown): item is OutOfRangeResult {
  return isMeasurement(item) && Object.prototype.hasOwnProperty.call(codes, item.code) &&
    Number.isFinite(item.min) && Number.isFinite(item.max) &&
    (item.direction === 'LOW' || item.direction === 'HIGH')
}

export function isResult(row: unknown): row is Result {
  if (!isRecord(row) || !Number.isInteger(row.id) || !Number.isInteger(row.userId)) return false
  const { hormoneResults, outOfRangeResults } = row
  if (!Array.isArray(hormoneResults) || !hormoneResults.every(isMeasurement) ||
      !Array.isArray(outOfRangeResults) || !outOfRangeResults.every(isFinding)) return false

  if (row.kind === 'invalid') return typeof row.error === 'string' && !('status' in row)
  return row.kind === 'valid' && !('error' in row) && hormoneResults.length > 0 &&
    row.status === (outOfRangeResults.length ? 'NOT IN RANGE' : 'IN RANGE')
}
