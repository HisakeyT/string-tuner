import { expect, test } from 'vitest'
import { centsBetween, getReading } from './tuner'
import { instruments } from '../../constants/instruments'

const tuning = instruments[0].tunings[0]
test('セント差と±3 cents境界', () => {
  expect(centsBetween(880, 440)).toBe(1200)
  expect(centsBetween(0, 440)).toBeNaN()
  for (const cents of [-4, -3, 0, 3, 4]) {
    const reading = getReading(110 * 2 ** (cents / 1200), tuning)
    expect(reading?.stringIndex).toBe(1)
    expect(reading?.cents).toBeCloseTo(cents)
    expect(reading?.status).toBe(
      cents < -3 ? 'low' : cents > 3 ? 'high' : 'in-tune',
    )
  }
})
test('手動モードは選択弦を固定し、未検出を一致にしない', () => {
  expect(getReading(110, tuning, 440, 0)?.stringIndex).toBe(0)
  expect(getReading(110, tuning, 440, 0)?.status).toBe('high')
  for (const frequency of [null, 0, -1, NaN, Infinity])
    expect(getReading(frequency, tuning)).toBeNull()
  expect(getReading(110, tuning, 440, -1)).toBeNull()
  expect(getReading(110, tuning, 440, 0.5)).toBeNull()
  expect(getReading(110.5, tuning, 442)?.status).toBe('in-tune')
})
