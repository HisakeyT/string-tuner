export type InstrumentId = 'acoustic' | 'electric' | 'bass4' | 'bass5' | 'bass6'
export interface StringNote {
  midi: number
  name: string
  octave: number
  frequency: number
}
export interface Tuning {
  id: string
  name: string
  strings: readonly StringNote[]
}
export interface Instrument {
  id: InstrumentId
  name: string
  tunings: readonly Tuning[]
}
