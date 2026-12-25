import type { Page } from '@playwright/test'

declare global {
  interface Window {
    audioTest: {
      frequency: number
      stopped: number
      closed: number
      starts: number
    }
  }
}

export async function mockAudio(page: Page, denied = false) {
  await page.addInitScript(
    ({ denied }) => {
      window.audioTest = { frequency: 110, stopped: 0, closed: 0, starts: 0 }
      const track = () => ({
        readyState: 'live',
        stop: () => {
          window.audioTest.stopped++
        },
      })
      Object.defineProperty(navigator, 'mediaDevices', {
        configurable: true,
        value: {
          getUserMedia: async () => {
            window.audioTest.starts++
            if (denied) throw new DOMException('Denied', 'NotAllowedError')
            const audioTrack = track()
            return {
              getTracks: () => [audioTrack],
              getAudioTracks: () => [audioTrack],
            }
          },
        },
      })
      const parameter = () => ({
        value: 0,
        cancelScheduledValues: () => {},
        setValueAtTime: () => {},
        linearRampToValueAtTime: () => {},
      })
      class MockContext {
        sampleRate = 48000
        currentTime = 0
        state = 'running'
        destination = {}
        resume = async () => {}
        close = async () => {
          this.state = 'closed'
          window.audioTest.closed++
        }
        createMediaStreamSource = () => ({
          connect: () => {},
          disconnect: () => {},
        })
        createAnalyser = () => ({
          fftSize: 8192,
          smoothingTimeConstant: 0,
          getFloatTimeDomainData: (frame: Float32Array) => {
            for (let i = 0; i < frame.length; i++)
              frame[i] = window.audioTest.frequency
                ? 0.3 *
                  Math.sin(
                    (2 * Math.PI * window.audioTest.frequency * i) /
                      this.sampleRate,
                  )
                : 0
          },
        })
        createOscillator = () => {
          const oscillator = {
            type: 'sine',
            frequency: parameter(),
            onended: null as (() => void) | null,
            connect: () => {},
            disconnect: () => {},
            start: () => {},
            stop: () => {
              setTimeout(() => oscillator.onended?.(), 40)
            },
          }
          return oscillator
        }
        createGain = () => ({ gain: parameter(), connect: () => {} })
      }
      Object.defineProperty(window, 'AudioContext', {
        configurable: true,
        value: MockContext,
      })
    },
    { denied },
  )
}
