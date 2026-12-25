import { useEffect, useRef, useState } from 'react'
import { ReferenceTone } from '../lib/audio/reference'

export function useReferenceTone() {
  const tone = useRef<ReferenceTone | null>(null)
  const [playing, setPlaying] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    tone.current = new ReferenceTone()
    return () => {
      tone.current?.stop()
      tone.current = null
    }
  }, [])
  function stop() {
    tone.current?.stop()
    setPlaying(false)
  }
  async function play(frequency: number) {
    stop()
    setError('')
    setPlaying(true)
    try {
      await tone.current?.play(frequency)
    } catch {
      setPlaying(false)
      setError(
        '基準音を再生できません。ブラウザーの音声設定を確認してください。',
      )
    }
  }
  return { playing, error, play, stop }
}
