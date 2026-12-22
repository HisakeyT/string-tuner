import { afterEach, expect, test, vi } from 'vitest'
import { Microphone } from './microphone'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

function mockCapture(getUserMedia: () => Promise<unknown>) {
  const close = vi.fn().mockResolvedValue(undefined)
  const disconnect = vi.fn()
  vi.stubGlobal('navigator', { mediaDevices: { getUserMedia } })
  vi.stubGlobal(
    'AudioContext',
    class {
      sampleRate = 48000
      state = 'running'
      resume = vi.fn().mockResolvedValue(undefined)
      close = close
      createAnalyser = () => ({ getFloatTimeDomainData: vi.fn() })
      createMediaStreamSource = () => ({ connect: vi.fn(), disconnect })
    },
  )
  return { close, disconnect }
}

test('権限拒否は状態に反映しAudioContextを解放する', async () => {
  const { close } = mockCapture(() =>
    Promise.reject(new DOMException('', 'NotAllowedError')),
  )
  const state = vi.fn()
  await new Microphone(state, vi.fn()).start()
  expect(state).toHaveBeenLastCalledWith('denied')
  expect(close).toHaveBeenCalledOnce()
})

test('権限待ちで停止した場合、遅れて返るトラックも停止する', async () => {
  let resolve!: (stream: unknown) => void
  mockCapture(
    () =>
      new Promise((r) => {
        resolve = r
      }),
  )
  const state = vi.fn()
  const mic = new Microphone(state, vi.fn())
  const pending = mic.start()
  mic.stop()
  const stop = vi.fn()
  resolve({ getTracks: () => [{ stop }] })
  await pending
  expect(stop).toHaveBeenCalledOnce()
  expect(state).toHaveBeenLastCalledWith('idle')
})

test('実サンプルレートを渡し、停止後は処理しない', async () => {
  vi.useFakeTimers()
  const stop = vi.fn()
  const { close, disconnect } = mockCapture(async () => ({
    getTracks: () => [{ stop }],
    getAudioTracks: () => [{ readyState: 'live' }],
  }))
  const frame = vi.fn()
  const mic = new Microphone(vi.fn(), frame)
  await mic.start()
  expect(frame.mock.calls[0][1]).toBe(48000)
  mic.stop()
  await vi.advanceTimersByTimeAsync(500)
  expect(frame).toHaveBeenCalledOnce()
  expect(close).toHaveBeenCalledOnce()
  expect(disconnect).toHaveBeenCalledOnce()
  expect(stop).toHaveBeenCalledOnce()
})
