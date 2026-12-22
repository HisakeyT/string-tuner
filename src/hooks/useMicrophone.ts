import { useEffect, useRef, useState } from 'react'
import { Microphone, type MicrophoneState } from '../lib/audio/microphone'

export function useMicrophone(
  onFrame: (frame: Float32Array, sampleRate: number) => void,
) {
  const [state, setState] = useState<MicrophoneState>('idle')
  const callback = useRef(onFrame)
  useEffect(() => {
    callback.current = onFrame
  }, [onFrame])
  const mic = useRef<Microphone | null>(null)
  useEffect(() => {
    const session = new Microphone(setState, (frame, rate) =>
      callback.current(frame, rate),
    )
    mic.current = session
    const hide = () => {
      if (document.hidden) session.stop()
    }
    document.addEventListener('visibilitychange', hide)
    return () => {
      document.removeEventListener('visibilitychange', hide)
      session.stop(false)
      mic.current = null
    }
  }, [])
  return {
    state,
    start: () => mic.current?.start(),
    stop: () => mic.current?.stop(),
  }
}
