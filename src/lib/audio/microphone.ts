export type MicrophoneState =
  | 'idle'
  | 'starting'
  | 'listening'
  | 'denied'
  | 'unsupported'
  | 'unavailable'
  | 'error'
export const FRAME_SIZE = 8192

/** Owns one capture session. A generation prevents pending permissions from reviving a stopped session. */
export class Microphone {
  private context?: AudioContext
  private stream?: MediaStream
  private source?: MediaStreamAudioSourceNode
  private timer?: ReturnType<typeof setTimeout>
  private generation = 0

  constructor(
    private readonly onState: (state: MicrophoneState) => void,
    private readonly onFrame: (frame: Float32Array, sampleRate: number) => void,
  ) {}

  async start() {
    this.stop(false)
    const generation = this.generation
    if (
      !globalThis.navigator?.mediaDevices?.getUserMedia ||
      !globalThis.AudioContext
    ) {
      this.onState('unsupported')
      return
    }
    this.onState('starting')
    try {
      // Construct/resume during the user gesture (required by mobile Safari).
      const context = new AudioContext()
      this.context = context
      const resume = context.resume()
      const capture = navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      })
      const [resumed, captured] = await Promise.allSettled([resume, capture])
      if (captured.status === 'fulfilled') {
        if (generation !== this.generation || resumed.status === 'rejected') {
          captured.value.getTracks().forEach((track) => track.stop())
        } else this.stream = captured.value
      }
      if (generation !== this.generation) return
      if (resumed.status === 'rejected') throw resumed.reason
      if (captured.status === 'rejected') throw captured.reason
      const stream = captured.value
      const analyser = context.createAnalyser()
      analyser.fftSize = FRAME_SIZE
      analyser.smoothingTimeConstant = 0
      this.source = context.createMediaStreamSource(stream)
      this.source.connect(analyser)
      const frame = new Float32Array(FRAME_SIZE)
      const tick = () => {
        if (generation !== this.generation) return
        if (
          context.state !== 'running' ||
          stream.getAudioTracks().every((track) => track.readyState === 'ended')
        ) {
          this.stop(false)
          this.onState('unavailable')
          return
        }
        analyser.getFloatTimeDomainData(frame)
        this.onFrame(frame, context.sampleRate)
        this.timer = setTimeout(tick, 80)
      }
      this.onState('listening')
      tick()
    } catch (error) {
      if (generation !== this.generation) return
      this.stop(false)
      const name = error instanceof Error ? error.name : ''
      this.onState(
        name === 'NotAllowedError' || name === 'SecurityError'
          ? 'denied'
          : name === 'NotFoundError' || name === 'NotReadableError'
            ? 'unavailable'
            : 'error',
      )
    }
  }

  stop(notify = true) {
    this.generation++
    clearTimeout(this.timer)
    this.source?.disconnect()
    this.stream?.getTracks().forEach((track) => track.stop())
    if (this.context && this.context.state !== 'closed')
      void this.context.close().catch(() => {})
    this.context = undefined
    this.source = undefined
    this.stream = undefined
    if (notify) this.onState('idle')
  }
}
