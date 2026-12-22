import { readFile, writeFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'
import { mockAudio } from './audio-mock'

// This test changes only the generated worker, then restores it. A dedicated
// project prevents two viewports from racing to publish different worker bytes.
test('新版の通知・利用者操作での切替・古いprecacheの削除', async ({
  page,
  context,
}) => {
  const workerPath = 'dist/sw.js'
  const original = await readFile(workerPath, 'utf8')
  const revision = /url:"icon\.svg",revision:"([^"]+)"/.exec(original)?.[1]
  expect(revision).toBeTruthy()
  try {
    await mockAudio(page)
    await page.goto('./')
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready
    })
    await page.reload()
    await expect
      .poll(() => page.evaluate(() => !!navigator.serviceWorker.controller))
      .toBe(true)
    await page.getByLabel('テーマ').selectOption('dark')
    await page
      .getByRole('button', { name: 'マイクを開始', exact: true })
      .click()
    await expect(page.getByText('一致', { exact: true })).toBeVisible()
    // A changed revision simulates deployment of a new static asset.
    await writeFile(
      workerPath,
      original.replaceAll(revision!, `${revision}-update-test`),
    )
    await page.evaluate(async () => {
      await (await navigator.serviceWorker.ready).update()
    })
    await expect(
      page.getByText('新しいバージョンを利用できます。'),
    ).toBeVisible()
    // Notification must not interrupt an active measurement.
    await expect(
      page.getByRole('button', { name: 'マイクを停止', exact: true }),
    ).toBeVisible()
    await page.getByRole('button', { name: '更新', exact: true }).click()
    await expect(
      page.getByRole('button', { name: 'マイクを開始', exact: true }),
    ).toBeVisible()
    await expect(page.getByLabel('テーマ')).toHaveValue('dark')
    await expect
      .poll(() =>
        page.evaluate(async () => {
          const names = await caches.keys()
          const keys = (
            await Promise.all(
              names.map(async (name) =>
                (await (await caches.open(name)).keys()).map((r) => r.url),
              ),
            )
          ).flat()
          return keys.filter((url) => url.includes('icon.svg'))
        }),
      )
      .toEqual([expect.stringContaining(`${revision}-update-test`)])
    await context.setOffline(true)
    await page.reload()
    await expect(
      page.getByRole('heading', { name: 'String Tuner' }),
    ).toBeVisible()
  } finally {
    await context.setOffline(false)
    await writeFile(workerPath, original)
  }
})
