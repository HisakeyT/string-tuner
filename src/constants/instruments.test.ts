import { describe, expect, test } from 'vitest'
import { instruments } from './instruments'

const guitar = [
  [40, 45, 50, 55, 59, 64],
  [39, 44, 49, 54, 58, 63],
  [38, 43, 48, 53, 57, 62],
  [38, 45, 50, 55, 59, 64],
  [37, 44, 49, 54, 58, 63],
  [36, 43, 48, 53, 57, 62],
  [35, 42, 47, 52, 56, 61],
  [38, 45, 50, 54, 57, 62],
  [38, 43, 50, 55, 59, 62],
  [38, 45, 50, 55, 57, 62],
]
const expected = [
  guitar,
  guitar,
  [
    [28, 33, 38, 43],
    [27, 32, 37, 42],
    [26, 31, 36, 41],
    [26, 33, 38, 43],
    [24, 31, 36, 41],
  ],
  [[23, 28, 33, 38, 43]],
  [[23, 28, 33, 38, 43, 48]],
]

describe('すべてのプリセット', () => {
  instruments.forEach((instrument, i) => {
    test(instrument.name, () => {
      expect(
        instrument.tunings.map((t) => t.strings.map((n) => n.midi)),
      ).toEqual(expected[i])
      instrument.tunings.forEach((t) =>
        t.strings.forEach((n, j) => {
          expect(n.frequency).toBeCloseTo(
            440 *
              2 ** ((expected[i][instrument.tunings.indexOf(t)][j] - 69) / 12),
            8,
          )
          expect(n.octave).toBe(Math.floor(n.midi / 12) - 1)
          expect(
            ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'][
              n.midi % 12
            ],
          ).toBe(n.name)
        }),
      )
    })
  })
})
