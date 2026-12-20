import { readFileSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { build } from 'esbuild'
import { expect, test } from '@playwright/test'

const fixtureOrigin = 'http://oryn.test'
let assets: Record<string, string>
let directory: string

test.beforeAll(async () => {
  directory = mkdtempSync(path.join(tmpdir(), 'oryn-e2e-'))
  const result = await build({
    entryPoints: ['tests/e2e/fixture.tsx'], outdir: directory, bundle: true, write: false,
    logOverride: { 'ignored-bare-import': 'silent' },
    define: { 'process.env.NODE_ENV': '"production"' },
  })
  assets = Object.fromEntries(result.outputFiles.map((file) => [path.basename(file.path), file.text]))
})

test.afterAll(() => rmSync(directory, { recursive: true, force: true }))

test.beforeEach(async ({ page }) => {
  await page.route(`${fixtureOrigin}/**`, (route) => {
    const pathname = new URL(route.request().url()).pathname
    if (pathname === '/docs/getting-started') {
      return route.fulfill({ contentType: 'text/html', body: readFileSync('docs/.next/server/app/docs/getting-started.html') })
    }
    const file = pathname.slice(1)
    if (file in assets) {
      return route.fulfill({ contentType: file.endsWith('.css') ? 'text/css' : 'application/javascript', body: assets[file] })
    }
    if (pathname === '/') return route.fulfill({
      contentType: 'text/html',
      body: '<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="/fixture.css"></head><body><div id="fixture"></div><script src="/fixture.js"></script></body></html>',
    })
    return route.fulfill({ status: 404 })
  })
})

test('traps focus and closes the inner overlay first', async ({ page }) => {
  await page.goto(fixtureOrigin)
  const outer = page.getByRole('button', { name: 'Open account drawer' })
  await outer.focus()
  await expect(outer).toBeFocused()
  await page.keyboard.press('Enter')
  const inner = page.getByRole('button', { name: 'Open details' })
  await inner.focus()
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog', { name: 'Details' })
  await expect(dialog.getByRole('button', { name: 'Details action' })).toBeFocused()
  await page.keyboard.press('Shift+Tab')
  await expect(dialog.getByRole('button', { name: 'Close dialog' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(inner).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(outer).toBeFocused()
})

test('validates a form using keyboard input', async ({ page }) => {
  await page.goto(fixtureOrigin)
  const email = page.getByRole('textbox', { name: 'Work email' })
  await email.focus()
  await page.keyboard.press('Enter')
  await expect(email).toBeFocused()
  await expect(page.getByRole('status')).toHaveCount(0)
  await page.keyboard.type('ops@example.test')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('status')).toHaveText('Account saved')
})

test('explores signed chart readings with keyboard and pointer and fits narrow screens', async ({ page, browserName }) => {
  await page.goto(fixtureOrigin)
  const explore = page.getByRole('button', { name: 'Explore chart points' })
  await explore.focus()
  await page.keyboard.press('Enter')
  await page.keyboard.press('ArrowRight')
  await expect(page.getByText('-4 %')).toBeVisible()
  await page.keyboard.press('Escape')
  const showTable = page.getByRole('button', { name: 'Show chart data' })
  if (browserName === 'firefox') await showTable.click()
  else await showTable.tap()
  await expect(page.getByRole('cell', { name: '-4 %' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  expect(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches)).toBe(true)
})

test('applies stored docs theme without waiting for hydration', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('oryn-ui-theme', 'light')
    localStorage.setItem('oryn-ui-style', 'normal')
  })
  // Keep JS bundles unavailable to prove the inline startup script does the work.
  await page.goto(`${fixtureOrigin}/docs/getting-started`)
  await expect(page.locator('html')).toHaveClass(/\blight\b/)
  await expect(page.locator('html')).toHaveAttribute('data-style', 'normal')
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'light')
})

test('renders focus indicators in forced colors', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Forced colors emulation is validated in Chromium.')
  await page.emulateMedia({ forcedColors: 'active' })
  await page.goto(fixtureOrigin)
  const trigger = page.getByRole('button', { name: 'Open account drawer' })
  await page.keyboard.press('Tab')
  await expect(trigger).toBeFocused()
  expect(await page.evaluate(() => matchMedia('(forced-colors: active)').matches)).toBe(true)
  await expect(trigger).not.toHaveCSS('outline-style', 'none')
})
