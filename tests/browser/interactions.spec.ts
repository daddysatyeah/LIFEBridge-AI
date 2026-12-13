import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test('desktop magnetic controls keep fixed hit areas and emergency links stay still', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const controls = [
    page.getByRole('link', { name: 'Start a report' }),
    page.getByRole('button', { name: 'Photo', exact: true }),
  ]
  for (const control of controls) {
    await control.scrollIntoViewIfNeeded()
    const before = (await control.boundingBox())!
    const face = control.locator('.button-face')
    const liquid = () => face.evaluate(element => getComputedStyle(element, '::before').transform)
    const fillBefore = await liquid()
    await page.mouse.move(before.x + before.width * .18, before.y + before.height * .28)
    const distance = () => face.evaluate(element => {
      const transform = getComputedStyle(element).transform
      if (transform === 'none') return 0
      const matrix = new DOMMatrix(transform)
      return Math.hypot(matrix.e, matrix.f)
    })
    await expect.poll(distance).toBeGreaterThan(4)
    await expect.poll(liquid).not.toBe(fillBefore)
    const after = (await control.boundingBox())!
    expect(after).toEqual(before)
    await page.mouse.move(0, 0)
    await expect.poll(distance).toBe(0)
  }
  const call = page.getByRole('link', { name: 'Call 112 in India' }).first()
  const fixed = (await call.boundingBox())!
  await page.mouse.move(fixed.x + 8, fixed.y + 8)
  expect(await call.boundingBox()).toEqual(fixed)
  await expect(call).toHaveAttribute('href', 'tel:112')
})

test('touch compresses the face without moving the emergency action', async ({ browser }) => {
  const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } })
  try {
    const page = await context.newPage()
    const mounted = page.waitForResponse(response => response.url().endsWith('/api/analyze'))
    await page.goto('/')
    await mounted
    await page.evaluate(() => document.fonts.ready)
    const start = page.getByRole('link', { name: 'Start a report' })
    const emergency = page.getByRole('link', { name: 'Call 112 in India' })
    const fixed = await emergency.boundingBox()
    const box = (await start.boundingBox())!
    const input = await context.newCDPSession(page)
    await input.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: box.x + 30, y: box.y + 20 }] })
    await expect.poll(() => start.locator('.button-face').evaluate(face => new DOMMatrix(getComputedStyle(face).transform).a)).toBeLessThan(1)
    expect(await start.boundingBox()).toEqual(box)
    await input.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] })
    await expect(start).not.toHaveAttribute('data-pressed', 'true')
    await start.tap()
    await expect(page.getByRole('heading', { name: 'Your report' })).toBeFocused()
    expect(await emergency.boundingBox()).toEqual(fixed)
  } finally {
    await context.close()
  }
})

test('evidence composition responds to its controls and to real source and plan state', async ({ page }) => {
  await page.goto('/')
  const stage = page.locator('.evidence-scene')
  const island = page.locator('.island')
  const launcher = page.getByRole('button', { name: 'Open report editor' })
  const y = (await launcher.boundingBox())!.y
  await expect(island).toHaveAttribute('data-phase', 'idle')
  await expect(stage).toHaveAttribute('data-stage', '0')
  await page.getByRole('button', { name: 'Act', exact: true }).click()
  await expect(stage).toHaveAttribute('data-stage', '2')
  await expect(stage.getByRole('status')).toHaveText('The example puts safe actions and official help first.')
  await page.getByRole('button', { name: 'Try an example' }).click()
  await expect(stage).toHaveAttribute('data-stage', '1')
  await page.getByRole('button', { name: 'Build action plan' }).click()
  await expect(stage).toHaveAttribute('data-stage', '2')
  await expect(island).toHaveAttribute('data-phase', 'ready')
  await expect(page.getByText('Plan ready', { exact: true })).toBeVisible()
  expect((await launcher.boundingBox())!.y).toBe(y)
  expect((await island.locator('.island-panel').boundingBox())!.y).toBeGreaterThan(y)
})

test('emergency mode exposes 112 immediately, restores focus and keeps the draft', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Flood', exact: true }).click()
  await expect(page.getByLabel('Incident type')).toHaveValue('flood')
  await page.getByLabel('What happened?').fill('Fictional flood exercise.')
  const mode = page.getByRole('button', { name: 'Emergency help', exact: true })
  await mode.click()
  await expect(mode).toHaveAttribute('aria-expanded', 'true')
  const panel = page.getByRole('region', { name: 'Emergency help in India' })
  await expect(panel.getByRole('heading')).toBeFocused()
  await expect(panel.getByRole('link', { name: 'Call 112 in India' })).toHaveAttribute('href', 'tel:112')
  await expect(panel.getByRole('link', { name: 'Official 112 information' })).toHaveAttribute('href', 'https://112.gov.in/')
  await expect(panel.getByRole('link', { name: 'Find local help' })).toHaveAttribute('href', '#resources')
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(255, 243, 242)')
  expect(await panel.locator('.emergency-signal').evaluate(element => getComputedStyle(element, '::before').animationName)).toBe('none')
  expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations).toEqual([])
  await page.keyboard.press('Escape')
  await expect(panel).toBeHidden()
  await expect(mode).toBeFocused()
  await expect(page.getByLabel('What happened?')).toHaveValue('Fictional flood exercise.')
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(255, 255, 255)')
})
