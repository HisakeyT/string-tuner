import { expect, test } from '@playwright/test'
import { mockAudio } from './audio-mock'

test('マイク検出・手動固定・未検出・停止', async ({ page }, info) => {
  await mockAudio(page)
  await page.goto('./')
  await expect(page.getByText('未検出', { exact: true })).toBeVisible()
  await expect(page.getByText('一致', { exact: true })).toHaveCount(0)
  await page.getByRole('button', { name: 'マイクを開始', exact: true }).click()
  await expect(page.getByText('一致', { exact: true })).toBeVisible()
  await expect(page.getByTestId('detected-note')).toHaveText('A2')
  await page.getByRole('button', { name: '6弦 E2', exact: true }).click()
  await expect(page.getByText('高い · 弦を緩める')).toBeVisible()
  await expect(
    page.getByRole('button', { name: '手動', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: '自動', exact: true }).click()
  await expect(page.getByText('一致', { exact: true })).toBeVisible()
  await page.screenshot({
    path: `docs/screenshots/${info.project.name}-listening.png`,
    fullPage: true,
  })
  await page.evaluate(() => {
    window.audioTest.frequency = 0
  })
  await expect(page.getByText('未検出', { exact: true })).toBeVisible()
  await expect(page.getByText('入力なし', { exact: false })).toBeVisible()
  await page.getByRole('button', { name: 'マイクを停止', exact: true }).click()
  expect(await page.evaluate(() => window.audioTest.stopped)).toBe(1)
  expect(await page.evaluate(() => window.audioTest.closed)).toBe(1)
})

test('楽器・プリセット変更と設定保存', async ({ page }) => {
  await mockAudio(page)
  await page.goto('./')
  await page.getByLabel('楽器・弦数').selectOption('bass4')
  await page.getByLabel('チューニング').selectOption('drop-c')
  await expect(
    page.getByRole('button', { name: '4弦 C1', exact: true }),
  ).toBeVisible()
  await page.getByLabel('A4基準周波数').selectOption('442')
  await page.getByLabel('テーマ').selectOption('dark')
  await page.reload()
  await expect(page.getByLabel('楽器・弦数')).toHaveValue('bass4')
  await expect(page.getByLabel('チューニング')).toHaveValue('drop-c')
  await expect(page.getByLabel('A4基準周波数')).toHaveValue('442')
  await expect(page.getByLabel('テーマ')).toHaveValue('dark')
  await page.getByRole('button', { name: '4弦 C1', exact: true }).click()
  await page.getByLabel('楽器・弦数').selectOption('bass5')
  await expect(page.getByLabel('チューニング')).toHaveValue('standard')
  await expect(
    page.getByRole('button', { name: '自動', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true')
  await expect(
    page.getByRole('button', { name: '5弦 B0', exact: true }),
  ).toBeVisible()
})

test('測定中のプリセット・基準周波数変更で古い測定を消す', async ({ page }) => {
  await mockAudio(page)
  await page.goto('./')
  await page.getByRole('button', { name: 'マイクを開始', exact: true }).click()
  await expect(page.getByText('一致', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: '5弦 A2', exact: true }).click()
  await page.getByLabel('チューニング').selectOption('whole-down')
  await expect(
    page.getByRole('button', { name: '自動', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByText('未検出', { exact: true })).toBeVisible()
  await page.evaluate(() => {
    window.audioTest.frequency = 98
  })
  await expect(page.getByText('一致', { exact: true })).toBeVisible()
  await page.getByLabel('A4基準周波数').selectOption('480')
  await expect(page.getByText('未検出', { exact: true })).toBeVisible()
  await expect(page.getByText('低い · 弦を締める')).toBeVisible()
})

test('基準音はマイクを停止し、次回マイク開始時に基準音も停止する', async ({
  page,
}) => {
  await mockAudio(page)
  await page.goto('./')
  await page.getByRole('button', { name: 'マイクを開始', exact: true }).click()
  await expect(page.getByText('一致', { exact: true })).toBeVisible()
  await page
    .getByRole('button', { name: '基準音を再生（5弦）', exact: true })
    .click()
  await expect(
    page.getByRole('button', { name: '基準音を停止', exact: true }),
  ).toBeVisible()
  await expect(page.getByText('未検出', { exact: true })).toBeVisible()
  expect(await page.evaluate(() => window.audioTest.stopped)).toBe(1)
  await page.getByRole('button', { name: 'マイクを開始', exact: true }).click()
  await expect(page.getByText('一致', { exact: true })).toBeVisible()
  await expect(
    page.getByRole('button', { name: '基準音を停止', exact: true }),
  ).toHaveCount(0)
})

test('権限拒否を案内する', async ({ page }) => {
  await mockAudio(page, true)
  await page.goto('./')
  await page.getByRole('button', { name: 'マイクを開始', exact: true }).click()
  await expect(page.getByRole('alert')).toContainText(
    'マイクが許可されていません',
  )
  await expect(
    page.getByRole('button', { name: 'マイクを開始', exact: true }),
  ).toBeVisible()
})

test('モバイル画面に横スクロールがない', async ({ page }, info) => {
  await page.goto('./')
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true)
  await page.screenshot({
    path: `docs/screenshots/${info.project.name}-light.png`,
    fullPage: true,
  })
  await page.getByLabel('テーマ').selectOption('dark')
  await page.screenshot({
    path: `docs/screenshots/${info.project.name}-dark.png`,
    fullPage: true,
  })
})
