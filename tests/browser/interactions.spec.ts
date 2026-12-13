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
  const launcher = page.getByRole('button', { name: /Quick actions/ })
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
  await expect(launcher).toHaveAccessibleName(/Plan ready/)
  await launcher.click()
  await expect(launcher).toHaveAttribute('aria-expanded', 'true')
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
  await expect(panel.getByRole('link', { name: 'Official help', exact: true })).toHaveAttribute('href', 'https://112.gov.in/')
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

test('each category loads a distinct fictional image and sets the working report category', async ({ page }) => {
  await page.goto('/')
  for (const [name, id] of [['Accident', 'road'], ['Flood', 'flood'], ['Medical', 'medical'], ['Missing person', 'missing'], ['Food shortage', 'food'], ['Public safety', 'safety']]) {
    const button = page.getByRole('button', { name, exact: true })
    await button.click()
    await expect(button).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByLabel('Incident type')).toHaveValue(id!)
    const photo = page.locator('.scene-image')
    await expect(photo).toHaveAttribute('src', '/' + id + '-example.webp')
    await photo.evaluate(image => (image as HTMLImageElement).decode())
  }
  await expect(page.locator('#sample-caption')).toContainText('Fictional scenario')
  await page.getByRole('button', { name: 'Understand', exact: true }).click()
  await expect(page.locator('.stage-voice')).toContainText('closed lane')
  await expect(page.locator('.stage-voice svg')).toHaveCount(0)
  await page.getByRole('button', { name: 'Act', exact: true }).click()
  await expect(page.locator('.stage-brief')).toContainText('threat is still active')
})

test('Dynamic Island connects quick actions to the draft, directory and emergency mode', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  const quick = page.getByRole('button', { name: /Quick actions/ })
  const island = page.locator('.island')
  await quick.click()
  const menu = island.getByRole('group', { name: 'Quick actions' })
  await expect(quick).toHaveAttribute('aria-expanded', 'true')
  await expect(quick).toHaveCSS('width', '310px')
  await expect(menu.getByRole('button', { name: 'View current report' })).toBeVisible()
  const defects = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
  expect(defects.violations).toEqual([])
  const chooser = page.waitForEvent('filechooser')
  await menu.getByRole('button', { name: 'Add photo' }).click()
  await (await chooser).setFiles('public/flood-example.webp')
  await expect(page.locator('.source-list summary').getByText('Photo')).toBeVisible()

  await quick.click()
  await menu.getByRole('button', { name: 'Find nearby help' }).click()
  await expect(page.locator('#resource-location')).toBeFocused()
  await quick.click()
  await menu.getByRole('button', { name: 'View current report' }).click()
  await expect(page.getByRole('heading', { name: 'Your report' })).toBeFocused()

  await quick.click()
  await menu.getByRole('button', { name: 'Record voice' }).click()
  await expect(island).toHaveAttribute('data-phase', 'recording')
  await quick.click()
  await island.getByRole('button', { name: 'Emergency help', exact: true }).click()
  await expect(quick).toHaveAttribute('aria-expanded', 'false')
  await expect(quick).toHaveAccessibleName(/Recording audio/)
  await expect(page.getByRole('region', { name: 'Emergency help in India' }).getByRole('link', { name: 'Call 112 in India' })).toBeVisible()
  await quick.click()
  await menu.getByRole('button', { name: 'Stop recording' }).click()
  await expect(island).toHaveAttribute('data-phase', 'idle')
  await expect(quick).toHaveAccessibleName(/Emergency/)
})
