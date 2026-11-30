/**
 * Calm ambient background music, generated live with the Web Audio API.
 * No audio files and no licensing: soft chord pads with a slow filter sweep
 * and a little reverb. Original to this app.
 *
 * It ducks (fades almost to silence) whenever something calls duck(true),
 * e.g. while the mic is recording or a question is read aloud, so it never
 * gets into a patient's recorded answer.
 */

type Listener = (on: boolean) => void

// Gentle progression in D major: Dmaj9 → Bm11 → Gmaj7 → Asus4 (Hz)
const CHORDS: number[][] = [
  [146.83, 220.0, 277.18, 329.63, 440.0],
  [123.47, 185.0, 220.0, 293.66, 369.99],
  [98.0, 196.0, 246.94, 293.66, 369.99],
  [110.0, 164.81, 220.0, 293.66, 329.63],
]
const CHORD_SECONDS = 8
const VOLUME = 0.12
const DUCKED = 0.012

class Ambient {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private bus: GainNode | null = null
  private timer: number | null = null
  private step = 0
  private duckReasons = new Set<string>()
  private listeners = new Set<Listener>()
  on = false

  subscribe(fn: Listener) {
    this.listeners.add(fn)
    return () => {
      this.listeners.delete(fn)
    }
  }

  private emit() {
    this.listeners.forEach((fn) => fn(this.on))
  }

  private setup() {
    const ctx = new AudioContext()
    const master = ctx.createGain()
    master.gain.value = 0
    master.connect(ctx.destination)

    // Simple reverb from a decaying noise impulse
    const len = ctx.sampleRate * 3
    const impulse = ctx.createBuffer(2, len, ctx.sampleRate)
    for (let ch = 0; ch < 2; ch++) {
      const d = impulse.getChannelData(ch)
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.5)
    }
    const reverb = ctx.createConvolver()
    reverb.buffer = impulse
    const wet = ctx.createGain()
    wet.gain.value = 0.55
    reverb.connect(wet).connect(master)

    // Warm low-pass that slowly opens and closes
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 900
    filter.Q.value = 0.6
    const lfo = ctx.createOscillator()
    lfo.frequency.value = 0.05
    const lfoAmt = ctx.createGain()
    lfoAmt.gain.value = 500
    lfo.connect(lfoAmt).connect(filter.frequency)
    lfo.start()

    const bus = ctx.createGain()
    bus.gain.value = 1
    bus.connect(filter)
    filter.connect(master)
    filter.connect(reverb)

    this.ctx = ctx
    this.master = master
    this.bus = bus
  }

  private playChord() {
    const ctx = this.ctx
    const bus = this.bus
    if (!ctx || !bus) return
    const notes = CHORDS[this.step % CHORDS.length]
    this.step++
    const t = ctx.currentTime
    const dur = CHORD_SECONDS + 4 // overlap with the next chord
    notes.forEach((f, i) => {
      for (const detune of [-6, 6]) {
        const osc = ctx.createOscillator()
        osc.type = i === 0 ? 'sine' : 'triangle'
        osc.frequency.value = f
        osc.detune.value = detune
        const g = ctx.createGain()
        const peak = (i === 0 ? 0.22 : 0.1) / notes.length
        g.gain.setValueAtTime(0, t)
        g.gain.linearRampToValueAtTime(peak, t + 3)
        g.gain.setValueAtTime(peak, t + dur - 4)
        g.gain.linearRampToValueAtTime(0, t + dur)
        osc.connect(g).connect(bus)
        osc.start(t)
        osc.stop(t + dur + 0.1)
      }
    })
  }

  private target() {
    return this.duckReasons.size > 0 ? DUCKED : VOLUME
  }

  private ramp(to: number, seconds: number) {
    if (!this.ctx || !this.master) return
    const g = this.master.gain
    const now = this.ctx.currentTime
    g.cancelScheduledValues(now)
    g.setValueAtTime(g.value, now)
    g.linearRampToValueAtTime(to, now + seconds)
  }

  async start() {
    if (this.on) return
    if (!this.ctx) this.setup()
    await this.ctx!.resume()
    this.on = true
    this.playChord()
    this.timer = window.setInterval(() => this.playChord(), CHORD_SECONDS * 1000)
    this.ramp(this.target(), 2.5)
    this.emit()
  }

  stop() {
    if (!this.on) return
    this.on = false
    if (this.timer) window.clearInterval(this.timer)
    this.timer = null
    this.ramp(0, 1.2)
    const ctx = this.ctx
    window.setTimeout(() => {
      if (!this.on) void ctx?.suspend()
    }, 1400)
    this.emit()
  }

  toggle() {
    if (this.on) this.stop()
    else void this.start()
  }

  /** Fade the music down while `reason` is active (recording, read-aloud…). */
  duck(reason: string, active: boolean) {
    if (active) this.duckReasons.add(reason)
    else this.duckReasons.delete(reason)
    if (this.on) this.ramp(this.target(), active ? 0.25 : 1.5)
  }
}

export const ambient = new Ambient()
