export interface Pitch {
  frequency: number
  confidence: number
  rms: number
}
export interface PitchOptions {
  minFrequency?: number
  maxFrequency?: number
  threshold?: number
  minRms?: number
}

/** YIN difference, cumulative mean normalization, first trough and parabolic interpolation. */
export function detectPitch(
  frame: Float32Array,
  sampleRate: number,
  options: PitchOptions = {},
): Pitch | null {
  const {
    minFrequency = 25,
    maxFrequency = 600,
    threshold = 0.12,
    minRms = 0.003,
  } = options
  if (
    !Number.isFinite(sampleRate) ||
    sampleRate <= 0 ||
    frame.length < 32 ||
    !Number.isFinite(minFrequency) ||
    !Number.isFinite(maxFrequency) ||
    minFrequency <= 0 ||
    maxFrequency <= minFrequency ||
    maxFrequency >= sampleRate / 2 ||
    !(threshold > 0 && threshold < 1) ||
    !(minRms >= 0)
  )
    return null
  let energy = 0
  let mean = 0
  for (const value of frame) {
    if (!Number.isFinite(value)) return null
    mean += value
  }
  mean /= frame.length
  for (const value of frame) energy += (value - mean) ** 2
  const rms = Math.sqrt(energy / frame.length)
  if (rms < minRms || rms === 0) return null
  // Block averaging before decimation suppresses high-frequency noise and bounds
  // the quadratic work while preserving at least eight samples per top frequency.
  const factor = Math.max(
    1,
    Math.floor(sampleRate / Math.max(12000, maxFrequency * 8)),
  )
  if (factor > 1) {
    const reduced = new Float32Array(Math.floor(frame.length / factor))
    for (let i = 0; i < reduced.length; i++) {
      let sum = 0
      for (let j = 0; j < factor; j++) sum += frame[i * factor + j]
      reduced[i] = sum / factor
    }
    frame = reduced
    sampleRate /= factor
  }
  const window = Math.floor(frame.length / 2)
  const maxTau = Math.min(window - 1, Math.ceil(sampleRate / minFrequency))
  const minTau = Math.max(2, Math.floor(sampleRate / maxFrequency))
  if (maxTau <= minTau) return null
  const normalized = new Float64Array(maxTau + 1)
  normalized[0] = 1
  let sum = 0
  for (let tau = 1; tau <= maxTau; tau++) {
    let difference = 0
    for (let i = 0; i < window; i++)
      difference += (frame[i] - frame[i + tau]) ** 2
    sum += difference
    normalized[tau] = sum > 0 ? (difference * tau) / sum : 1
  }
  for (let tau = minTau; tau < maxTau; tau++) {
    if (normalized[tau] >= threshold) continue
    // Search the whole first threshold valley rather than stopping at a small
    // noise-induced local dip on the descending side of a low-frequency trough.
    let best = tau
    while (tau + 1 < maxTau && normalized[tau + 1] < threshold) {
      tau++
      if (normalized[tau] < normalized[best]) best = tau
    }
    tau = best
    const left = normalized[tau - 1]
    const center = normalized[tau]
    const right = normalized[tau + 1]
    const denominator = left - 2 * center + right
    const shift =
      denominator === 0
        ? 0
        : Math.max(-1, Math.min(1, (0.5 * (left - right)) / denominator))
    const frequency = sampleRate / (tau + shift)
    if (frequency < minFrequency || frequency > maxFrequency) return null
    return { frequency, confidence: Math.max(0, 1 - center), rms }
  }
  return null
}
