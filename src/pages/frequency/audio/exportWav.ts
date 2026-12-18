import type { Song } from '../model/types'
import { studio } from './engine'
export async function exportWav(song: Song) {
  const rate = 44100,
    interval = 15 / song.bpm
  const ctx = new OfflineAudioContext(
    1,
    Math.ceil(rate * (64 * interval + 1.6)),
    rate,
  )
  const mix = studio(ctx)
  mix.tune(song)
  for (let i = 0; i < 64; i++) mix.schedule(song, i % 16, i * interval + 0.02)
  const pcm = (await ctx.startRendering()).getChannelData(0)
  const bytes = new ArrayBuffer(44 + pcm.length * 2),
    view = new DataView(bytes)
  const text = (at: number, value: string) =>
    [...value].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)))
  const u32 = (at: number, value: number) => view.setUint32(at, value, true)
  const u16 = (at: number, value: number) => view.setUint16(at, value, true)
  text(0, 'RIFF')
  u32(4, bytes.byteLength - 8)
  text(8, 'WAVEfmt ')
  u32(16, 16)
  u16(20, 1)
  u16(22, 1)
  u32(24, rate)
  u32(28, rate * 2)
  u16(32, 2)
  u16(34, 16)
  text(36, 'data')
  u32(40, pcm.length * 2)
  for (let i = 0; i < pcm.length; i++)
    view.setInt16(44 + 2 * i, Math.max(-1, Math.min(1, pcm[i])) * 32767, true)
  const a = document.createElement('a')
  const url = URL.createObjectURL(new Blob([bytes], { type: 'audio/wav' }))
  a.href = url
  a.download = 'frequency-' + song.bpm + 'bpm.wav'
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}
