import { useEffect, useMemo, useState } from 'react'
import { loadSession, saveSession } from '../model/session'
import { generate, voices } from '../model/patterns'
export function useSession() {
  const [saved] = useState(loadSession)
  const [bank, setBank] = useState(saved.bank)
  const [patterns, setPatterns] = useState(saved.patterns)
  const pattern = patterns[bank]
  const [muted, setMuted] = useState(saved.muted)
  const [filter, setFilter] = useState(saved.filter)
  const [reverb, setReverb] = useState(saved.reverb)
  const [volume, setVolume] = useState(saved.volume)
  const [undo, setUndo] = useState<{ bank: number; rows: string[] } | null>(
    null,
  )

  useEffect(() => {
    saveSession({ patterns, bank, muted, filter, reverb, volume })
  }, [patterns, bank, muted, filter, reverb, volume])

  const song = useMemo(
    () => ({ ...pattern, muted, filter, reverb, volume }),
    [pattern, muted, filter, reverb, volume],
  )
  function edit(patch: Partial<typeof pattern>) {
    if (patch.rows) setUndo(null)
    setPatterns((prev) =>
      prev.map((p, i) => (i === bank ? { ...p, ...patch } : p)),
    )
  }

  function flip(row: number, col: number) {
    const rows = [...pattern.rows]
    const enabled = rows[row][col] === '0'
    rows[row] =
      rows[row].slice(0, col) + (enabled ? '1' : '0') + rows[row].slice(col + 1)
    edit({ rows })
    return enabled && !muted[row]
  }

  function replaceRows(rows: string[]) {
    edit({ rows })
    setUndo({ bank, rows: pattern.rows })
  }
  return {
    song,
    bank,
    patterns,
    setBank,
    flip,
    mute: (row: number) =>
      setMuted((m) => m.map((v, i) => (i === row ? !v : v))),
    setTempo: (bpm: number) => edit({ bpm }),
    setFilter,
    setVolume,
    setReverb,
    randomize: () => replaceRows(generate()),
    clear: () => replaceRows(voices.map(() => '0'.repeat(16))),
    undo: undo?.bank === bank ? () => edit({ rows: undo.rows }) : undefined,
  }
}
