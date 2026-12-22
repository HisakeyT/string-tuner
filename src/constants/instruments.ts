import type { Instrument, Tuning } from '../types/music'
import { midiToNote } from '../lib/music/notes'

function tuning(id: string, name: string, notes: number[]): Tuning {
  return { id, name, strings: notes.map(midiToNote) }
}

const guitar = [
  tuning('standard', 'Standard', [40, 45, 50, 55, 59, 64]),
  tuning('half-down', '半音下げ', [39, 44, 49, 54, 58, 63]),
  tuning('whole-down', '全音下げ', [38, 43, 48, 53, 57, 62]),
  tuning('drop-d', 'Drop D', [38, 45, 50, 55, 59, 64]),
  tuning('drop-c-sharp', 'Drop C♯', [37, 44, 49, 54, 58, 63]),
  tuning('drop-c', 'Drop C', [36, 43, 48, 53, 57, 62]),
  tuning('drop-b', 'Drop B', [35, 42, 47, 52, 56, 61]),
  tuning('open-d', 'Open D', [38, 45, 50, 54, 57, 62]),
  tuning('open-g', 'Open G', [38, 43, 50, 55, 59, 62]),
  tuning('dadgad', 'DADGAD', [38, 45, 50, 55, 57, 62]),
]

export const instruments: readonly Instrument[] = [
  { id: 'acoustic', name: 'アコギ', tunings: guitar },
  { id: 'electric', name: 'エレキ', tunings: guitar },
  {
    id: 'bass4',
    name: 'ベース 4弦',
    tunings: [
      tuning('standard', 'Standard', [28, 33, 38, 43]),
      tuning('half-down', '半音下げ', [27, 32, 37, 42]),
      tuning('whole-down', '全音下げ', [26, 31, 36, 41]),
      tuning('drop-d', 'Drop D', [26, 33, 38, 43]),
      tuning('drop-c', 'Drop C', [24, 31, 36, 41]),
    ],
  },
  {
    id: 'bass5',
    name: 'ベース 5弦',
    tunings: [tuning('standard', 'Standard', [23, 28, 33, 38, 43])],
  },
  {
    id: 'bass6',
    name: 'ベース 6弦',
    tunings: [tuning('standard', 'Standard', [23, 28, 33, 38, 43, 48])],
  },
]
