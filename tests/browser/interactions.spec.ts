import { expect, test } from '@playwright/test'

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
    await page.mouse.move(before.x + 7, before.y + 8)
    const face = control.locator('.button-face')
    const distance = () => face.evaluate(element => {
      const transform = getComputedStyle(element).transform
      if (transform === 'none') return 0
      const matrix = new DOMMatrix(transform)
      return Math.hypot(matrix.e, matrix.f)
    })
    await expect.poll(distance).toBeGreaterThan(4)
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
    await expect(page.getByRole('heading', { name: 'Tell us what happened.' })).toBeFocused()
    expect(await emergency.boundingBox()).toEqual(fixed)
  } finally {
    await context.close()
  }
})

test('sculpture responds to controls and to real source and plan state', async ({ page }) => {
  await page.goto('/')
  const stage = page.locator('.sculpture-frame')
  await expect(stage).toHaveAttribute('data-stage', '0')
  await page.getByRole('button', { name: 'Act', exact: true }).click()
  await expect(stage).toHaveAttribute('data-stage', '2')
  await expect(page.getByText('Find safe next steps and official help.')).toBeVisible()
  await page.getByRole('button', { name: 'Try an example' }).click()
  await expect(stage).toHaveAttribute('data-stage', '1')
  await page.getByRole('button', { name: 'Build action plan' }).click()
  await expect(stage).toHaveAttribute('data-stage', '2')
  await expect(page.getByText('Plan ready', { exact: true })).toBeVisible()
})
