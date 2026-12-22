import type { Tuning } from '../../types/music'
import { centsBetween, getReading, type Reading } from '../music/tuner'
import { midiToFrequency } from '../music/notes'
import type { Pitch } from './yin'

export function frequencyRange(tuning: Tuning, reference: number) {
  return {
    minFrequency: midiToFrequency(tuning.strings[0].midi, reference) * 0.7,
    maxFrequency:
      midiToFrequency(
        tuning.strings[tuning.strings.length - 1].midi,
        reference,
      ) * 1.5,
  }
}

/** Five-frame median rejects isolated octave spikes; three frames confirm a string change. */
export class PitchTracker {
  private samples: number[] = []
  private current: number | null = null
  private pending: number | null = null
  private count = 0
  private misses = 0
  private last: Reading | null = null

  reset() {
    this.samples = []
    this.current = null
    this.pending = null
    this.count = 0
    this.misses = 0
    this.last = null
  }

  update(
    pitch: Pitch | null,
    tuning: Tuning,
    reference: number,
    manual: number | null,
  ): Reading | null {
    const range = frequencyRange(tuning, reference)
    if (
      !pitch ||
      pitch.confidence < 0.88 ||
      pitch.rms < 0.003 ||
      !Number.isFinite(pitch.frequency) ||
      pitch.frequency < range.minFrequency ||
      pitch.frequency > range.maxFrequency
    ) {
      if (++this.misses >= 3) {
        this.reset()
        return null
      }
      return this.last
    }
    this.misses = 0
    this.samples.push(pitch.frequency)
    if (this.samples.length > 5) this.samples.shift()
    if (this.samples.length < 3) return null
    const sorted = [...this.samples].sort((a, b) => a - b)
    const frequency = sorted[Math.floor(sorted.length / 2)]
    const candidate = getReading(frequency, tuning, reference, manual)
    if (!candidate) {
      this.reset()
      return null
    }
    if (manual !== null || this.current === null)
      this.current = candidate.stringIndex
    else if (candidate.stringIndex !== this.current) {
      const currentTarget = midiToFrequency(
        tuning.strings[this.current].midi,
        reference,
      )
      const advantage =
        Math.abs(centsBetween(frequency, currentTarget)) -
        Math.abs(candidate.cents)
      if (advantage > 35) {
        if (this.pending !== candidate.stringIndex) {
          this.pending = candidate.stringIndex
          this.count = 0
        }
        if (++this.count >= 3) {
          this.current = candidate.stringIndex
          this.pending = null
          this.count = 0
        }
      } else {
        this.pending = null
        this.count = 0
      }
    } else {
      this.pending = null
      this.count = 0
    }
    this.last = getReading(frequency, tuning, reference, this.current)
    return this.last
  }
}
