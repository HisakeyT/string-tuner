import { expect, test } from 'vitest'
import { PitchTracker, frequencyRange } from './tracker'
import { instruments } from '../../constants/instruments'

const tuning = instruments[0].tunings[0]
const pitch = (frequency: number) => ({ frequency, rms: 0.2, confidence: 0.99 })
test('孤立したオクターブ誤検出を抑え、連続した弦変更は追従する', () => {
  const tracker = new PitchTracker()
  for (let i = 0; i < 5; i++) tracker.update(pitch(110), tuning, 440, null)
  expect(tracker.update(pitch(220), tuning, 440, null)?.frequency).toBe(110)
  expect(tracker.update(pitch(110), tuning, 440, null)?.stringIndex).toBe(1)
  let reading
  for (let i = 0; i < 7; i++)
    reading = tracker.update(pitch(196), tuning, 440, null)
  expect(reading?.stringIndex).toBe(3)
  expect(reading?.status).toBe('in-tune')
  expect(tracker.update(null, tuning, 440, null)).not.toBeNull()
  tracker.update(null, tuning, 440, null)
  expect(tracker.update(null, tuning, 440, null)).toBeNull()
})
test('境界の揺れで弦を切り替えず、リセット後は古い測定を使わない', () => {
  const tracker = new PitchTracker()
  for (let i = 0; i < 5; i++) tracker.update(pitch(110), tuning, 440, null)
  const middle = Math.sqrt(110 * tuning.strings[2].frequency)
  for (let i = 0; i < 10; i++)
    expect(
      tracker.update(
        pitch(middle * 2 ** ((i % 2 ? 5 : -5) / 1200)),
        tuning,
        440,
        null,
      )?.stringIndex,
    ).toBe(1)
  tracker.reset()
  expect(tracker.update(pitch(110), tuning, 440, 0)).toBeNull()
  tracker.update(pitch(110), tuning, 440, 0)
  expect(tracker.update(pitch(110), tuning, 440, 0)?.stringIndex).toBe(0)
})
test('ベース低音を許容し、範囲外・低信頼度を除外する', () => {
  const bass = instruments[3].tunings[0]
  expect(frequencyRange(bass, 440).minFrequency).toBeLessThan(30.9)
  const tracker = new PitchTracker()
  for (let i = 0; i < 3; i++) tracker.update(pitch(30.8677), bass, 440, null)
  expect(tracker.update(pitch(30.8677), bass, 440, null)?.status).toBe(
    'in-tune',
  )
  tracker.reset()
  expect(
    tracker.update({ ...pitch(30), confidence: 0.3 }, bass, 440, null),
  ).toBeNull()
  expect(tracker.update(pitch(2000), bass, 440, null)).toBeNull()
})
