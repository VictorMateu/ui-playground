import type { Song, Settings } from '../model/types'
import { createInstruments, noise } from './instruments'
// The live sequencer and the offline WAV renderer share the same signal path.
export function studio(ctx: BaseAudioContext) {
  const input = ctx.createBiquadFilter()
  const room = ctx.createConvolver()
  const wet = ctx.createGain(),
    master = ctx.createGain()
  const analyser = ctx.createAnalyser()
  analyser.fftSize = 1024
  const hit = createInstruments(ctx, input)
  room.buffer = noise(ctx, 1.35, 3)
  input.connect(room).connect(wet).connect(master)
  input.connect(master)
  master.connect(analyser).connect(ctx.destination)
  let initialized = false
  function tune(s: Settings) {
    const t = ctx.currentTime
    if (!initialized) {
      input.frequency.value = 190 * 96 ** (s.filter / 100)
      wet.gain.value = s.reverb / 85
      master.gain.value = s.volume / 120
      initialized = true
      return
    }
    input.frequency.setTargetAtTime(190 * 96 ** (s.filter / 100), t, 0.015)
    wet.gain.setTargetAtTime(s.reverb / 85, t, 0.015)
    master.gain.setTargetAtTime(s.volume / 120, t, 0.012)
  }
  function schedule(song: Song, step: number, time: number) {
    song.rows.forEach((row, i) => {
      if (row[step] === '1' && !song.muted[i]) hit(i, step, time, song)
    })
  }
  return { analyser, tune, schedule, hit }
}
