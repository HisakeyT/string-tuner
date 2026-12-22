import { afterEach, expect, test, vi } from 'vitest'
import {
  defaultSettings,
  loadSettings,
  saveSettings,
  validateSettings,
} from './settings'

afterEach(() => vi.unstubAllGlobals())
test('設定の不正値と楽器にないプリセットは初期値へ戻す', () => {
  expect(validateSettings(null)).toEqual(defaultSettings)
  expect(
    validateSettings({
      instrumentId: 'bass5',
      tuningId: 'drop-c',
      reference: Infinity,
      mode: 'invalid',
    }),
  ).toEqual({ ...defaultSettings, instrumentId: 'bass5' })
  for (const reference of [NaN, -1, 399, 481, '442'])
    expect(validateSettings({ reference }).reference).toBe(440)
  expect(validateSettings({ reference: 442, mode: 'dark' }).reference).toBe(442)
})
test('ストレージ破損や拒否でもアプリを継続する', () => {
  vi.stubGlobal('localStorage', {
    getItem: () => '{',
    setItem: () => {
      throw new Error('storage disabled')
    },
  })
  expect(loadSettings()).toEqual(defaultSettings)
  expect(() => saveSettings(defaultSettings)).not.toThrow()
})
