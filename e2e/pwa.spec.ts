import { expect, test } from '@playwright/test'
import { mockAudio } from './audio-mock'

test('サブパスのmanifestと初回ロード後のオフライン利用', async ({
  page,
  context,
}) => {
  await mockAudio(page)
  await page.goto('./')
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await page.reload()
  await expect
    .poll(() => page.evaluate(() => !!navigator.serviceWorker.controller))
    .toBe(true)
  const manifestURL = await page
    .locator('link[rel="manifest"]')
    .getAttribute('href')
  expect(manifestURL).toBe('/string-tuner/manifest.webmanifest')
  const manifest = await (await page.request.get(manifestURL!)).json()
  expect(manifest.start_url).toBe('./')
  expect(manifest.icons).toHaveLength(3)
  await context.setOffline(true)
  await page.reload()
  await expect(
    page.getByRole('heading', { name: 'String Tuner' }),
  ).toBeVisible()
  await page.getByLabel('楽器・弦数').selectOption('bass5')
  await page.evaluate(() => {
    window.audioTest.frequency = 30.8677
  })
  await page.getByRole('button', { name: 'マイクを開始', exact: true }).click()
  await expect(page.getByText('一致', { exact: true })).toBeVisible()
  await expect(page.getByTestId('detected-note')).toHaveText('B0')
  await context.setOffline(false)
})
