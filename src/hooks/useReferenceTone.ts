import { useEffect, useRef, useState } from 'react'
import { ReferenceTone } from '../lib/audio/reference'

export function useReferenceTone() {
  const tone = useRef<ReferenceTone | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const [playing, setPlaying] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    tone.current = new ReferenceTone()
    return () => {
      clearTimeout(timer.current)
      tone.current?.stop()
      tone.current = null
    }
  }, [])
  function stop() {
    clearTimeout(timer.current)
    tone.current?.stop()
    setPlaying(false)
  }
  async function play(frequency: number) {
    stop()
    setError('')
    setPlaying(true)
    try {
      if (await tone.current?.play(frequency))
        timer.current = setTimeout(stop, 3100)
    } catch {
      setPlaying(false)
      setError(
        '基準音を再生できません。ブラウザーの音声設定を確認してください。',
      )
    }
  }
  return { playing, error, play, stop }
}
