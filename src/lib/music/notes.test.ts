import { expect, test } from 'vitest'
import { midiToFrequency } from './notes'

test('A4の基準周波数', () => {
  expect(midiToFrequency(69)).toBe(440)
})
