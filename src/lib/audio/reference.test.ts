import { afterEach, expect, test, vi } from 'vitest'
import { ReferenceTone } from './reference'

afterEach(() => vi.unstubAllGlobals())

test('基準音の音量・3秒の停止予約・明示停止時の解放', async () => {
  const close = vi.fn().mockResolvedValue(undefined)
  const stop = vi.fn()
  const ramp = vi.fn()
  const frequency = { value: 0 }
  const oscillator = {
    type: 'sine',
    frequency,
    connect: vi.fn(),
    disconnect: vi.fn(),
    start: vi.fn(),
    stop,
  }
  vi.stubGlobal(
    'AudioContext',
    class {
      currentTime = 10
      state = 'running'
      destination = {}
      resume = async () => {}
      close = close
      createOscillator = () => oscillator
      createGain = () => ({
        gain: { setValueAtTime: vi.fn(), linearRampToValueAtTime: ramp },
        connect: vi.fn(),
      })
    },
  )
  const tone = new ReferenceTone()
  await tone.play(440)
  expect(frequency.value).toBe(440)
  expect(oscillator.type).toBe('sawtooth')
  expect(ramp).toHaveBeenCalledWith(0.35, 10.04)
  expect(ramp).toHaveBeenCalledWith(0, 13)
  expect(stop).toHaveBeenCalledWith(13.02)
  tone.stop()
  expect(close).toHaveBeenCalledOnce()
})

test('再生の開始待ちで停止したら発音しない', async () => {
  let resume!: () => void
  const create = vi.fn()
  const close = vi.fn().mockResolvedValue(undefined)
  vi.stubGlobal(
    'AudioContext',
    class {
      state = 'running'
      resume = () =>
        new Promise<void>((resolve) => {
          resume = resolve
        })
      close = close
      createOscillator = create
    },
  )
  const tone = new ReferenceTone()
  const playing = tone.play(110)
  tone.stop()
  resume()
  expect(await playing).toBe(false)
  expect(create).not.toHaveBeenCalled()
  expect(close).toHaveBeenCalledOnce()
})
