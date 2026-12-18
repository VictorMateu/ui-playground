import type { Song } from '../model/types'
export function noise(ctx: BaseAudioContext, seconds: number, decay = 0) {
  const buffer = ctx.createBuffer(
    1,
    Math.floor(ctx.sampleRate * seconds),
    ctx.sampleRate,
  )
  const data = buffer.getChannelData(0)
  let seed = 547
  for (let i = 0; i < data.length; i++) {
    seed = Math.imul(seed, 16807) >>> 0
    data[i] = (seed / 2147483648 - 1) * (1 - i / data.length) ** decay
  }
  return buffer
}

export function createInstruments(ctx: BaseAudioContext, input: AudioNode) {
  const hiss = noise(ctx, 0.22)
  function hit(row: number, step: number, t: number, s: Song) {
    const beat = 60 / s.bpm
    function envelope(level: number, length: number) {
      const gain = ctx.createGain()
      gain.gain.setValueAtTime(0, t)
      gain.gain.linearRampToValueAtTime(level, t + 0.003)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + length)
      gain.connect(input)
      return gain
    }
    function tone(
      hz: number,
      type: OscillatorType,
      level: number,
      length: number,
      end?: number,
    ) {
      const osc = ctx.createOscillator()
      osc.type = type
      osc.frequency.setValueAtTime(hz, t)
      if (end) osc.frequency.exponentialRampToValueAtTime(end, t + 0.09)
      osc.connect(envelope(level, length))
      osc.start(t)
      osc.stop(t + length)
    }
    if (row === 0) {
      tone(155, 'sine', 0.92, 0.47, 45)
      tone(730, 'triangle', 0.17, 0.029, 80)
    }
    if (row === 1 || row === 2) {
      const snare = row === 1
      const source = ctx.createBufferSource(),
        hp = ctx.createBiquadFilter()
      source.buffer = hiss
      hp.type = 'highpass'
      hp.frequency.value = snare ? 1400 : 7400
      source
        .connect(hp)
        .connect(
          envelope(snare ? 0.42 : step % 2 ? 0.13 : 0.2, snare ? 0.21 : 0.082),
        )
      source.start(t)
      if (snare) tone(235, 'triangle', 0.39, 0.16, 145)
    }
    if (row === 3) {
      const note =
        s.root *
        2 **
          ([0, 0, 0, 3, 0, 0, 7, 10, -5, -5, -5, -2, -5, 0, 7, 10][step] / 12)
      tone(note, 'sine', 0.55, beat * 1.35)
      tone(note * 2, 'triangle', 0.17, beat)
    }
    if (row === 4) {
      const note =
        s.root *
        4 *
        2 **
          ([12, 10, 7, 3, 0, 7, 10, 15, 12, 10, 3, 7, 5, 10, 12, 7][step] / 12)
      tone(note, 'triangle', 0.24, beat * 1.6)
      tone(note * 2.01, 'sine', 0.08, beat)
      tone(note * 1.5, 'sine', 0.09, beat * 1.1)
    }
  }

  return hit
}
