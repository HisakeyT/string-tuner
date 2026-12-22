import { expect, test } from '@playwright/test'

test('実際のMediaDevices・Web Audio APIで合成音源を検出する', async ({
  page,
}) => {
  await page.goto('./')
  await page.getByRole('button', { name: 'マイクを開始', exact: true }).click()
  await expect(page.getByText('一致', { exact: true })).toBeVisible({
    timeout: 10000,
  })
  await expect(page.getByTestId('detected-note')).toHaveText('A2')
  await expect(page.getByTestId('reading')).toContainText('110.0 Hz')
  await page.getByRole('button', { name: 'マイクを停止', exact: true }).click()
  await expect(page.getByText('未検出', { exact: true })).toBeVisible()
})
