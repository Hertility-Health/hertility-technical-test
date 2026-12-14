import { expect, test } from '@playwright/test'
import type { Result } from '../../shared/results'

test('filters real results locally and combines status with user search', async ({ page }) => {
  let requests = 0
  page.on('request', request => { if (new URL(request.url()).pathname === '/results') requests++ })
  await page.goto('/')
  const rows = page.getByRole('rowheader')
  const filter = page.getByRole('combobox', { name: 'Filter by status' })
  await expect(rows).toHaveCount(15)
  const initialRequests = requests
  expect(initialRequests).toBeGreaterThan(0)

  await page.getByText('In range', { exact: true }).first().click()
  await expect(filter).toHaveValue('IN RANGE')
  await expect(rows).toHaveCount(10)
  await filter.selectOption('NOT IN RANGE')
  await expect(rows).toHaveText(['1', '5', '9', '12', '14'])
  await expect(page.getByRole('radio', { name: /5 Not in range/i })).toBeChecked()
  await page.getByRole('searchbox').fill('105')
  await expect(rows).toHaveText(['5'])
  await filter.selectOption('IN RANGE')
  await expect(page.getByText('No results match your search or filter.')).toBeVisible()
  await page.getByRole('button', { name: 'Clear filters' }).click()
  await expect(rows).toHaveCount(15)
  expect(requests).toBe(initialRequests)
})

test('row reveals only findings, Details opens all seven measurements independently', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('cell', { name: '105', exact: true }).click()
  const findings = page.getByRole('list', { name: 'Out-of-range measurements for result 5' })
  await expect(findings.getByRole('listitem')).toHaveText([/FSH.*5\.5.*Below/, /TEST.*2\.03.*Above/])
  await page.getByRole('button', { name: 'Details for user 105' }).click()
  const dialog = page.getByRole('dialog', { name: 'User 105' })
  await expect(dialog.getByRole('listitem')).toHaveCount(7)
  await expect(dialog.getByText('IN RANGE', { exact: true })).toHaveCount(5)
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(findings).toBeVisible()
  await page.getByRole('button', { name: 'Findings for result 5' }).press('Enter')
  await expect(findings).toBeHidden()
})

test('narrow screens keep the controls accessible and link to the official site', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await page.goto('/')
  const website = page.getByRole('link', { name: /Hertility website/ })
  await expect(website).toHaveText('Hertility')
  await expect(website).toHaveAttribute('href', 'https://hertilityhealth.com/')
  await expect(website).toHaveAttribute('target', '_blank')
  await page.getByRole('button', { name: 'Details for user 101' }).click()
  await expect(page.getByRole('dialog')).toContainText('120 pmol/L')
  await page.getByRole('button', { name: 'Close details' }).click()
  await expect(page.getByRole('dialog')).toBeHidden()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  const list = page.getByRole('region', { name: 'Results list' })
  expect(await list.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
  expect(await list.locator('.status-cell, .badge').evaluateAll(cells =>
    cells.every(cell => cell.scrollWidth <= cell.clientWidth))).toBe(true)
})

test('wide screens contain the filters and keep the list stable as results shrink', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 720 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const rows = page.getByRole('rowheader')
  await expect(rows).toHaveCount(15)
  await page.evaluate(() => document.fonts.ready.then(() => undefined))
  const overview = await page.locator('.overview').boundingBox()
  const filters = await page.getByRole('group', { name: 'Quick status filters' }).boundingBox()
  if (!overview || !filters) throw new Error('Missing dashboard header')
  expect(filters.y + filters.height).toBeLessThanOrEqual(overview.y + overview.height + 1)

  const list = page.getByRole('region', { name: 'Results list' })
  const before = await list.boundingBox()
  expect(before).not.toBeNull()
  await page.getByRole('combobox').selectOption('NOT IN RANGE')
  await expect(rows).toHaveCount(5)
  expect(await list.boundingBox()).toEqual(before)
  await page.getByRole('searchbox').fill('105')
  await expect(rows).toHaveCount(1)
  expect(await list.boundingBox()).toEqual(before)
})

test('data errors keep known findings and user history across filters', async ({ page }) => {
  const high = { code: 'AMH', value: 120, units: 'pmol/L' }
  const rows: Result[] = [
    {
      id: 1, userId: 101, kind: 'invalid', error: 'Unknown hormone codes: XYZ',
      hormoneResults: [high, { code: 'XYZ', value: 4, units: 'IU/L' }],
      outOfRangeResults: [{ ...high, code: 'AMH', min: 7.14, max: 95, direction: 'HIGH' }],
    },
    {
      id: 2, userId: 101, kind: 'valid', status: 'IN RANGE',
      hormoneResults: [{ ...high, value: 50 }], outOfRangeResults: [],
    },
  ]
  await page.route('**/results', route => route.fulfill({ json: rows }))
  await page.goto('/')
  await expect(page.getByText('1 data error')).toBeVisible()
  await page.getByRole('button', { name: 'Findings for result 1' }).click()
  await expect(page.getByText('Unknown hormone codes: XYZ')).toBeVisible()
  await expect(page.getByRole('listitem')).toContainText('120 pmol/L')
  await page.getByRole('combobox').selectOption('NOT IN RANGE')
  await expect(page.getByRole('rowheader')).toHaveCount(0)
  await page.getByRole('combobox').selectOption('IN RANGE')
  await expect(page.getByRole('rowheader')).toHaveText(['2'])
  await page.getByRole('button', { name: 'Details for user 101' }).click()
  await expect(page.getByRole('dialog').getByRole('listitem')).toHaveCount(3)
})

test('a failed request can be retried and an empty response is not an error', async ({ page }) => {
  let failed = true
  await page.route('**/results', route => route.fulfill(failed ? { status: 503 } : { json: [] }))
  await page.goto('/')
  await expect(page.getByRole('alert')).toContainText('Unable to load')
  failed = false
  await page.getByRole('button', { name: 'Retry' }).click()
  await expect(page.getByText('No hormone results available.')).toBeVisible()
  await expect(page.getByRole('alert')).toHaveCount(0)
})

const measurement = { code: 'AMH', value: 120, units: 'pmol/L' } as const
const finding = { ...measurement, min: 7.14, max: 95 }
const result = {
  id: 1, userId: 101, kind: 'valid', status: 'NOT IN RANGE',
  hormoneResults: [measurement], outOfRangeResults: [{ ...finding, direction: 'HIGH' }],
} satisfies Result

for (const [scenario, changes] of Object.entries({
  'null measurement': { hormoneResults: [null] },
  'missing direction': { outOfRangeResults: [finding] },
  'inconsistent status': { status: 'IN RANGE' },
})) {
  test(`rejects a response with ${scenario} and recovers on retry`, async ({ page }) => {
    let malformed = true
    await page.route('**/results', route => route.fulfill({
      json: [malformed ? { ...result, ...changes } : result],
    }))
    await page.goto('/')
    await expect(page.getByRole('alert')).toContainText('Unable to load')
    malformed = false
    await page.getByRole('button', { name: 'Retry' }).click()
    await page.getByRole('button', { name: 'Details for user 101' }).click()
    await expect(page.getByRole('dialog')).toContainText('HIGH')
  })
}
