import { useEffectEvent, useEffect, useRef, useState } from 'react'
import { studio } from '../audio/engine'
import type { Song } from '../model/types'

function engine() {
  const ctx = new AudioContext()
  return { ctx, ...studio(ctx) }
}
export function useSequencer(song: Song) {
  const audio = useRef<ReturnType<typeof engine> | null>(null)
  const current = useRef(song)
  const [playing, setPlaying] = useState(false)
  const [step, setStep] = useState(-1)
  const position = useRef(0)
  const [error, setError] = useState(false)
  useEffect(() => {
    current.current = song
    audio.current?.tune(song)
  }, [song])
  useEffect(
    () => () => {
      void audio.current?.ctx.close()
    },
    [],
  )
  function open() {
    try {
      const unit = (audio.current ??= engine())
      if (unit.ctx.state === 'suspended')
        void unit.ctx.resume().catch(() => {
          setError(true)
          setPlaying(false)
        })
      unit.tune(current.current)
      return unit
    } catch {
      setError(true)
    }
  }
  useEffect(() => {
    if (!playing) return
    const unit = audio.current!
    const pending = new Set<number>()
    let next = unit.ctx.currentTime + 0.025
    // Schedule sound on the audio clock. UI timers only move the playhead.
    function queue() {
      const now = unit.ctx.currentTime
      if (next < now) next = now + 0.01
      while (next < now + 0.085) {
        const index = position.current
        unit.schedule(current.current, index, next)
        const timer = window.setTimeout(
          () => {
            pending.delete(timer)
            setStep(index)
          },
          (next - now) * 1000,
        )
        pending.add(timer)
        next += 15 / current.current.bpm
        position.current = (index + 1) % 16
      }
    }
    queue()
    const id = window.setInterval(queue, 22)
    return () => {
      clearInterval(id)
      pending.forEach(clearTimeout)
    }
  }, [playing])
  function stop() {
    setPlaying(false)
    setStep(-1)
    position.current = 0
    void audio.current?.ctx.close()
    audio.current = null
  }
  function toggle() {
    if (playing) {
      position.current = (step + 1) % 16
      setPlaying(false)
      void audio.current?.ctx.close()
      audio.current = null
    } else if (open()) setPlaying(true)
  }
  function preview(row: number, index: number) {
    if (playing) return
    const unit = open()
    if (unit) unit.hit(row, index, unit.ctx.currentTime + 0.02, current.current)
  }
  const onSpace = useEffectEvent(toggle)
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        e.code === 'Space' &&
        !e.repeat &&
        !(e.target instanceof HTMLButtonElement)
      ) {
        e.preventDefault()
        onSpace()
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])
  return { playing, step, toggle, stop, preview, audio, error }
}
