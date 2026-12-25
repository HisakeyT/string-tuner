/** Audible harmonic-rich tone with a short envelope to avoid clicks. */
export class ReferenceTone {
  private context?: AudioContext
  private oscillator?: OscillatorNode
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
      gain.gain.setValueAtTime(0.35, context.currentTime + 2.9)
      gain.gain.linearRampToValueAtTime(0, context.currentTime + 3)
      oscillator.connect(gain)
      gain.connect(context.destination)
      oscillator.start()
      oscillator.stop(context.currentTime + 3.02)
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
    if (this.oscillator) {
      this.oscillator.disconnect()
      try {
        this.oscillator.stop()
      } catch {
        /* Already ended. */
      }
    }
    if (this.context && this.context.state !== 'closed')
      void this.context.close().catch(() => {})
    this.oscillator = undefined
    this.context = undefined
  }
}
