import { instruments } from '../constants/instruments'
import type { InstrumentId } from '../types/music'

export interface Settings {
  instrumentId: InstrumentId
  tuningId: string
  reference: number
  mode: 'light' | 'dark'
}
export const defaultSettings: Settings = {
  instrumentId: 'acoustic',
  tuningId: 'standard',
  reference: 440,
  mode: 'light',
}
export const SETTINGS_KEY = 'string-tuner-settings-v1'

export function validateSettings(value: unknown): Settings {
  if (!value || typeof value !== 'object') return { ...defaultSettings }
  const data = value as Record<string, unknown>
  const instrument =
    instruments.find((i) => i.id === data.instrumentId) ?? instruments[0]
  return {
    instrumentId: instrument.id,
    tuningId:
      instrument.tunings.find((t) => t.id === data.tuningId)?.id ?? 'standard',
    reference:
      typeof data.reference === 'number' &&
      Number.isFinite(data.reference) &&
      data.reference >= 400 &&
      data.reference <= 480
        ? data.reference
        : 440,
    mode: data.mode === 'dark' ? 'dark' : 'light',
  }
}

export function loadSettings(): Settings {
  try {
    return validateSettings(
      JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? 'null'),
    )
  } catch {
    return { ...defaultSettings }
  }
}
export function saveSettings(settings: Settings) {
  try {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify(validateSettings(settings)),
    )
  } catch {
    /* Disabled/full storage should not prevent tuning. */
  }
}
