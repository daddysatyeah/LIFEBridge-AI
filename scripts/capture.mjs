import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const base = process.env.CAPTURE_URL || 'http://127.0.0.1:4180'
const output = new URL('../docs/screenshots/', import.meta.url)
await mkdir(output, { recursive: true })
const browser = await chromium.launch(process.env.PW_CHANNEL === 'chrome' ? { channel: 'chrome' } : {})
const shot = (page, name) => page.screenshot({ path: fileURLToPath(new URL(name + '.jpg', output)), quality: 90 })
try {
  const desktop = await browser.newPage({ viewport: { width: 1440, height: 940 }, reducedMotion: 'reduce' })
  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' })
  for (const page of [desktop, mobile]) {
    await page.goto(base)
    await page.evaluate(() => document.fonts.ready)
    await page.locator('.scene-image').evaluate(image => image.decode())
  }
  await shot(desktop, 'desktop')
  await shot(mobile, 'mobile')
  for (const [page, name] of [[desktop, 'island'], [mobile, 'mobile-island']]) {
    const trigger = page.getByRole('button', { name: /Quick actions/ })
    await trigger.click()
    await page.getByRole('button', { name: 'Record voice' }).waitFor()
    await shot(page, name)
    await page.keyboard.press('Escape')
  }
  for (const [page, name] of [[desktop, 'emergency'], [mobile, 'mobile-emergency']]) {
    await page.getByRole('button', { name: 'Emergency help', exact: true }).click()
    await page.getByRole('region', { name: 'Emergency help in India' }).waitFor()
    await shot(page, name)
    await page.getByRole('button', { name: 'Close emergency mode' }).click()
  }
  await desktop.getByRole('button', { name: 'Try an example' }).click()
  await desktop.locator('.source-list summary').filter({ hasText: 'E1' }).click()
  await desktop.getByRole('img', { name: /Screenshot E/ }).waitFor()
  await desktop.locator('#report').evaluate(element => element.scrollIntoView())
  await shot(desktop, 'evidence')
  await desktop.getByRole('button', { name: 'Build action plan' }).click()
  await desktop.getByRole('heading', { name: 'Your action plan.' }).waitFor()
  await shot(desktop, 'action-plan')
  await desktop.locator('.brief').evaluate(element => element.scrollIntoView())
  await shot(desktop, 'brief')
  await mobile.getByRole('combobox', { name: 'Language' }).selectOption('hi')
  await mobile.getByRole('button', { name: 'उदाहरण देखें' }).click()
  await mobile.getByRole('button', { name: 'कार्य योजना बनाएँ' }).click()
  await mobile.getByRole('heading', { name: 'आपकी कार्य योजना।' }).waitFor()
  await mobile.evaluate(() => document.fonts.ready)
  await shot(mobile, 'hindi-plan')
} finally {
  await browser.close()
}
