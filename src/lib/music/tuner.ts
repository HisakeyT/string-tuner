import type { Tuning } from '../../types/music'
import { midiToFrequency } from './notes'

export type TuningStatus = 'low' | 'high' | 'in-tune' | 'undetected'
export interface Reading {
  stringIndex: number
  frequency: number
  target: number
  cents: number
  status: TuningStatus
}

export function centsBetween(frequency: number, target: number): number {
  return frequency > 0 &&
    target > 0 &&
    Number.isFinite(frequency) &&
    Number.isFinite(target)
    ? 1200 * Math.log2(frequency / target)
    : NaN
}

export function getReading(
  frequency: number | null,
  tuning: Tuning,
  reference = 440,
  manualIndex: number | null = null,
): Reading | null {
  if (
    frequency === null ||
    !(frequency > 0) ||
    !Number.isFinite(frequency) ||
    !(reference > 0) ||
    !Number.isFinite(reference)
  )
    return null
  if (
    manualIndex !== null &&
    (!Number.isInteger(manualIndex) || !tuning.strings[manualIndex])
  )
    return null
  const targets = tuning.strings.map((note) =>
    midiToFrequency(note.midi, reference),
  )
  if (!targets.length) return null
  const stringIndex =
    manualIndex ??
    targets.reduce(
      (best, target, i) =>
        Math.abs(centsBetween(frequency, target)) <
        Math.abs(centsBetween(frequency, targets[best]))
          ? i
          : best,
      0,
    )
  const target = targets[stringIndex]
  const cents = centsBetween(frequency, target)
  return {
    stringIndex,
    frequency,
    target,
    cents,
    status:
      Math.abs(cents) <= 3 + 1e-9 ? 'in-tune' : cents < 0 ? 'low' : 'high',
  }
}
