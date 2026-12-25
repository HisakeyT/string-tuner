/** Audible harmonic-rich tone with a short envelope to avoid clicks. */
export class ReferenceTone {
  private context?: AudioContext
  private oscillator?: OscillatorNode
  private gain?: GainNode
  private generation = 0

  async play(frequency: number) {
    this.stop()
    const generation = this.generation
    if (!Number.isFinite(frequency) || frequency <= 0)
      throw new Error('Invalid frequency')
    const context = new AudioContext()
    this.context = context
    try {
      await context.resume()
      if (generation !== this.generation) return false
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      // Sawtooth harmonics make low notes audible on small speakers.
      oscillator.type = 'sawtooth'
      oscillator.frequency.value = frequency
      gain.gain.setValueAtTime(0, context.currentTime)
      gain.gain.linearRampToValueAtTime(0.35, context.currentTime + 0.04)
      oscillator.connect(gain)
      gain.connect(context.destination)
      oscillator.start()
      this.gain = gain
      this.oscillator = oscillator
      return true
    } catch (error) {
      if (generation !== this.generation) return false
      this.stop()
      throw error
    }
  }

  stop() {
    this.generation++
    const { context, oscillator, gain } = this
    this.oscillator = undefined
    this.context = undefined
    this.gain = undefined
    const close = () => {
      oscillator?.disconnect()
      if (context && context.state !== 'closed')
        void context.close().catch(() => {})
    }
    if (context && oscillator && gain && context.state === 'running') {
      const now = context.currentTime
      gain.gain.cancelScheduledValues(now)
      gain.gain.setValueAtTime(gain.gain.value, now)
      gain.gain.linearRampToValueAtTime(0, now + 0.03)
      oscillator.onended = close
      oscillator.stop(now + 0.04)
    } else {
      close()
    }
  }
}
