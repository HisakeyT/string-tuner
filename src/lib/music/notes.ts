export function midiToFrequency(midi: number, reference = 440): number {
  return reference * 2 ** ((midi - 69) / 12)
}

export function midiToNote(midi: number) {
  const names = [
    'C',
    'C♯',
    'D',
    'D♯',
    'E',
    'F',
    'F♯',
    'G',
    'G♯',
    'A',
    'A♯',
    'B',
  ]
  return {
    midi,
    name: names[((midi % 12) + 12) % 12],
    octave: Math.floor(midi / 12) - 1,
    frequency: midiToFrequency(midi),
  }
}
