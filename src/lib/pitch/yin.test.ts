import { expect, test } from 'vitest'
import { detectPitch } from './yin'
import { instruments } from '../../constants/instruments'

function wave(frequency: number, rate = 48000, harmonic = 0) {
  return Float32Array.from(
    { length: 8192 },
    (_, i) =>
      0.3 * Math.sin((2 * Math.PI * frequency * i) / rate) +
      harmonic * Math.sin((4 * Math.PI * frequency * i) / rate),
  )
}

test('全プリセットの音を44.1/48/96kHzで検出', () => {
  const frequencies = new Set(
    instruments.flatMap((i) =>
      i.tunings.flatMap((t) => t.strings.map((n) => n.frequency)),
    ),
  )
  for (const rate of [44100, 48000, 96000])
    for (const frequency of frequencies) {
      const pitch = detectPitch(wave(frequency, rate), rate)
      expect(pitch, `${frequency}Hz @ ${rate}`).not.toBeNull()
      expect(
        Math.abs(1200 * Math.log2(pitch!.frequency / frequency)),
      ).toBeLessThan(2)
      expect(pitch!.confidence).toBeGreaterThan(0.98)
    }
})

test('強い倍音とDCオフセットでも基本周波数を検出', () => {
  for (const f of [30.8677, 32.7032, 82.4069, 110, 329.6276]) {
    const frame = wave(f, 48000, 0.5).map((v) => v + 0.1)
    const pitch = detectPitch(frame, 48000)
    expect(pitch).not.toBeNull()
    expect(Math.abs(1200 * Math.log2(pitch!.frequency / f))).toBeLessThan(2)
  }
})

test('低音にノイズが混じっても基本周波数を検出', () => {
  let seed = 42
  for (const frequency of [30.8677, 32.7032, 82.4069, 196]) {
    const frame = wave(frequency, 48000, 0.2).map((value) => {
      seed = (seed * 1664525 + 1013904223) >>> 0
      return value + (seed / 2 ** 32 - 0.5) * 0.1
    })
    const pitch = detectPitch(frame, 48000)
    expect(pitch).not.toBeNull()
    expect(
      Math.abs(1200 * Math.log2(pitch!.frequency / frequency)),
    ).toBeLessThan(3)
  }
})

test('無音・DC・不正入力・ランダムノイズを除外', () => {
  expect(detectPitch(new Float32Array(8192), 48000)).toBeNull()
  expect(detectPitch(new Float32Array(8192).fill(0.5), 48000)).toBeNull()
  expect(detectPitch(new Float32Array(8192).fill(NaN), 48000)).toBeNull()
  expect(detectPitch(wave(110), 0)).toBeNull()
  expect(detectPitch(wave(110), NaN)).toBeNull()
  expect(detectPitch(wave(110), 48000, { minFrequency: -1 })).toBeNull()
  let seed = 7
  const noise = Float32Array.from({ length: 8192 }, () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 2 ** 32 - 0.5
  })
  expect(detectPitch(noise, 48000)).toBeNull()
  expect(
    detectPitch(
      wave(110).map((v) => v * 0.001),
      48000,
    ),
  ).toBeNull()
})
