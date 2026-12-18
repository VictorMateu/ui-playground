import { presets, voices } from './patterns'

const key = 'frequency:session:v1'
const initial = {
  bank: 0,
  patterns: presets,
  filter: 89,
  reverb: 24,
  volume: 72,
  muted: voices.map(() => false),
}
type Session = typeof initial

export function loadSession(): Session {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return initial
    const saved: Session = JSON.parse(raw)
    if (
      !Number.isInteger(saved.bank) ||
      !presets[saved.bank] ||
      ![saved.volume, saved.filter, saved.reverb].every(
        (v) => Number.isInteger(v) && v >= 0 && v <= 100,
      ) ||
      saved.muted.length !== voices.length ||
      !saved.muted.every((v) => typeof v === 'boolean') ||
      saved.patterns.length !== presets.length
    )
      return initial
    const patterns = presets.map((preset, i) => {
      const { bpm, rows } = saved.patterns[i]
      if (
        !Number.isInteger(bpm) ||
        bpm < 60 ||
        bpm > 180 ||
        rows.length !== voices.length ||
        !rows.every((row) => typeof row === 'string' && /^[01]{16}$/.test(row))
      )
        return preset
      return { ...preset, bpm, rows }
    })
    return { ...saved, patterns }
  } catch {
    return initial
  }
}
export function saveSession(session: Session) {
  try {
    localStorage.setItem(key, JSON.stringify(session))
  } catch {
    /* Storage may be disabled. Editing still works in memory. */
  }
}
