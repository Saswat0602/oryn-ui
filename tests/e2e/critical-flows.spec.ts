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
    const docsPages = ['/docs/getting-started', '/docs/examples/operations-dashboard', '/docs/examples/agent-workspace', '/docs/examples/glass-toolbar']
    if (docsPages.includes(pathname)) {
      return route.fulfill({ contentType: 'text/html', body: readFileSync(`docs/.next/server/app${pathname}.html`) })
    }
    if (pathname.startsWith('/_next/static/')) {
      return route.fulfill({ path: path.join('docs/.next', decodeURIComponent(pathname.slice('/_next/'.length))) })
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
  await page.route('**/_next/static/**/*.js', (route) => route.abort())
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


test('dismisses menus above dialogs and completes interrupted exit motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto(fixtureOrigin)
  await page.getByRole('button', { name: 'Open account drawer' }).click()
  const dialogTrigger = page.getByRole('button', { name: 'Open details' })
  await dialogTrigger.click()
  const dialog = page.getByRole('dialog', { name: 'Details' })
  await expect(dialog).toHaveCSS('animation-name', 'fadeIn')
  const menuTrigger = dialog.getByRole('button', { name: 'Detail options' })
  await menuTrigger.click()
  await expect(page.getByRole('menu')).toHaveCSS('animation-name', 'fadeIn')
  await page.keyboard.press('Escape')
  await expect(menuTrigger).toBeFocused()
  await expect(dialog).toBeVisible()
  await menuTrigger.click()
  await expect(page.getByRole('menuitem', { name: 'Copy incident number' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(page.locator('[role="menu"]')).toHaveCount(0)

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await menuTrigger.click()
  await expect(page.getByRole('menu')).toHaveCSS('animation-name', 'none')
  await page.keyboard.press('Escape')
  await expect(page.locator('[role="menu"]')).toHaveCount(0)
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog', { name: 'Details' })).toHaveCount(0)
  await expect(dialogTrigger).toBeFocused()
})

test('runs operations filters, details, and reproducible preview settings', async ({ page }) => {
  await page.goto(`${fixtureOrigin}/docs/examples/operations-dashboard`)
  const search = page.getByRole('checkbox', { name: 'Search', exact: true })
  await search.uncheck()
  await expect(page.getByRole('textbox', { name: 'Search table' })).toHaveCount(0)
  await expect(page).toHaveURL(/search=off/)
  await page.getByRole('button', { name: 'Code', exact: true }).click()
  await expect(page.locator('pre')).toContainText('searchable={false}')
  await page.getByLabel('Import style').selectOption('copy')
  await expect(page.locator('pre')).toContainText('components/ui/oryn/data-table')
  await page.getByRole('button', { name: 'Reset', exact: true }).click()
  await expect(page.locator('pre')).toContainText('searchable={true}')
  await expect(page).toHaveURL(/operations-dashboard$/)
  await page.getByRole('button', { name: 'Preview', exact: true }).click()

  const filter = page.getByRole('combobox', { name: 'Filter regions' })
  await expect(page.locator('html')).toHaveClass(/\bdark\b/)
  await filter.focus()
  await page.keyboard.press('ArrowDown')
  await expect(page.getByRole('option', { name: 'EU West' })).toBeVisible()
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  await page.keyboard.press('Escape')
  const remove = page.getByRole('button', { name: 'Remove region filter EU West' })
  await expect(remove).toBeVisible()
  await remove.focus()
  await page.keyboard.press('Enter')
  await expect(filter).toBeFocused()
  const details = page.getByRole('button', { name: 'Inspect Billing Workers' })
  await details.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog', { name: 'Billing Workers' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(details).toBeFocused()
  await page.getByLabel('Scenario').selectOption('error')
  await expect(page.getByText('Telemetry request timed out')).toBeVisible()
  await page.getByRole('button', { name: 'Retry', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Inspect Billing Workers' })).toBeVisible()
  await page.getByLabel('Scenario').selectOption('empty')
  await expect(page.getByText('No services found')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})

test('sends, stops, retries and inspects a deterministic agent run', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('oryn-ui-theme', 'light'))
  await page.goto(`${fixtureOrigin}/docs/examples/agent-workspace`)
  const composer = page.getByRole('textbox', { name: 'Incident prompt' })
  await composer.fill('Summarize the billing incident')
  await page.getByRole('button', { name: 'Send prompt' }).click()
  await expect(composer).toBeFocused()
  await expect(page.getByText('Run started', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Stop generating' }).click()
  await expect(page.getByText('Run stopped', { exact: true })).toBeVisible()
  await page.getByLabel('Simulate incident lookup outage').check()
  await composer.fill('Check the rollout')
  await composer.press('Enter')
  await expect(page.getByText('Run failed. Incident lookup unavailable.')).toBeVisible()
  await page.getByRole('button', { name: /Lookup incident/ }).click()
  await expect(page.getByText(/Demo incident service returned 503/)).toBeVisible()
  await page.getByRole('button', { name: 'Retry run' }).click()
  await expect(page.getByText('Run completed', { exact: true })).toBeVisible()
  await page.getByText('Sources', { exact: true }).click()
  await expect(page.getByText('Incident INC-2041 · Billing worker retries')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})


test('keeps the translucent toolbar legible with solid, reduced-motion, and contrast settings', async ({ page, browserName }) => {
  await page.goto(`${fixtureOrigin}/docs/examples/glass-toolbar`)
  const toolbar = page.getByRole('group', { name: 'Analytics toolbar' })
  const solid = toolbar.getByRole('button', { name: 'Solid background' })
  await expect(solid).toBeVisible()
  const effect = () => toolbar.evaluate((element) => {
    const style = getComputedStyle(element)
    return style.getPropertyValue('backdrop-filter') || style.getPropertyValue('-webkit-backdrop-filter') || 'none'
  })
  const supportsBlur = await page.evaluate(() => CSS.supports('backdrop-filter', 'blur(1px)') || CSS.supports('-webkit-backdrop-filter', 'blur(1px)'))
  if (supportsBlur) expect(await effect()).toMatch(/blur/)
  await solid.click()
  await expect(solid).toHaveAttribute('aria-pressed', 'true')
  expect(await effect()).toBe('none')
  await toolbar.getByRole('button', { name: 'Success rate' }).click()
  await expect(page.getByRole('img', { name: 'Successful requests' })).toBeVisible()
  expect(await solid.evaluate((element) => Number.parseFloat(getComputedStyle(element).transitionDuration))).toBeLessThanOrEqual(0.001)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)

  await page.evaluate(() => localStorage.setItem('oryn-ui-theme', 'light'))
  await page.reload()
  await expect(page.locator('html')).toHaveClass(/\blight\b/)
  if (browserName === 'chromium') {
    await page.emulateMedia({ forcedColors: 'active' })
    expect(await effect()).toBe('none')
    await expect(toolbar).toHaveCSS('color', await page.evaluate(() => {
      const probe = document.createElement('span')
      probe.style.color = 'CanvasText'
      document.body.append(probe)
      const color = getComputedStyle(probe).color
      probe.remove()
      return color
    }))
  }
})
