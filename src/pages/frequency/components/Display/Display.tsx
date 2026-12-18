import s from './Display.module.css'
import { useEffect, useRef, type RefObject } from 'react'

type Props = {
  audio: RefObject<{ analyser: AnalyserNode } | null>
  playing: boolean
  name: string
  bpm: number
  step: number
  pattern: number
}
export default function Display({
  audio,
  playing,
  name,
  bpm,
  step,
  pattern,
}: Props) {
  const screen = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = screen.current!
    const ctx = canvas.getContext('2d')!
    const samples = new Float32Array(1024)
    let id = 0
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    function draw() {
      const live = playing && audio.current && !reduced
      if (live) audio.current?.analyser.getFloatTimeDomainData(samples)
      ctx.clearRect(0, 0, 800, 110)
      ctx.fillStyle = '#ff993c'
      for (let i = 0; i < 200; i++) {
        const x = i / 200
        const env = 0.15 + 0.85 * Math.sin(Math.PI * x) ** 0.6
        const wave =
          Math.sin(x * (28 + pattern * 5)) +
          0.5 * Math.sin(71 * x) +
          0.3 * Math.sin(173 * x)
        const height = live
          ? Math.min(54, 2 + Math.abs(samples[i * 5]) * 103)
          : 2 + Math.abs(wave * env * (0.5 + 0.5 * Math.cos(i * 13.4))) * 30
        ctx.fillRect(i * 4, 55 - height, 2.6, height * 2)
      }
      if (live) id = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(id)
  }, [playing, pattern, audio])
  return (
    <section className={s.display}>
      <div>
        <strong>
          {String(pattern + 1).padStart(2, '0')} / {name}
        </strong>
        <b>
          {bpm} <small>BPM</small>
        </b>
      </div>
      <canvas width="800" height="110" ref={screen} aria-hidden="true" />
      <div>
        <span>{playing ? '▶ PLAYING' : step < 0 ? '■ READY' : 'Ⅱ PAUSED'}</span>
        <span>4/4 &nbsp;·&nbsp; 1/16</span>
        <span>STEP {String(step + 1).padStart(2, '0')}/16</span>
      </div>
    </section>
  )
}
