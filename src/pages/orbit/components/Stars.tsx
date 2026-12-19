import { useEffect, useRef } from 'react'
import s from '../orbit.module.css'

export default function Stars({
  index,
  system,
}: {
  index: number
  system: boolean
}) {
  const trails = useRef<HTMLCanvasElement>(null)
  const last = useRef(index)
  useEffect(() => {
    const el = trails.current!
    const diff = last.current < 0 ? 0 : index - last.current
    last.current = system ? -1 : index
    if (
      !diff ||
      system ||
      matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return
    const dir = Math.sign(Math.abs(diff) > 4 ? -diff : diff)
    const w = (el.width = el.clientWidth),
      h = (el.height = el.clientHeight)
    const ctx = el.getContext('2d')!
    const particles = Array.from({ length: 360 }, () => ({
      x: Math.random() * 1.5 - 0.25,
      y: Math.random(),
      z: Math.random() ** 2,
    }))
    let frame = 0
    const start = performance.now()
    function tick(now: number) {
      const t = Math.max(0, Math.min(1, (now - start) / 910))
      ctx.clearRect(0, 0, w, h)
      if (t >= 1) return
      const power = Math.sin(Math.PI * t) ** 3
      ctx.strokeStyle = '#c8e3ff'
      for (const star of particles) {
        const x = w * (star.x - dir * (t - 0.5) * star.z * 0.68)
        const y = h * star.y
        ctx.globalAlpha = power * star.z * 0.65
        ctx.beginPath()
        ctx.moveTo(x, y)
        ctx.lineTo(x + dir * (2 + power * star.z * w * 0.066), y)
        ctx.stroke()
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      ctx.clearRect(0, 0, w, h)
    }
  }, [index, system])
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const el = ref.current!
    const ctx = el.getContext('2d')!
    const observer = new ResizeObserver(() => {
      const dpr = Math.min(devicePixelRatio, 2)
      const w = (el.width = Math.round(el.clientWidth * dpr)),
        h = (el.height = Math.round(el.clientHeight * dpr))
      let seed = 365
      const random = () =>
        (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
      ctx.clearRect(0, 0, w, h)
      for (let i = 0; i < (w * h) / (300 * dpr * dpr); i++) {
        const x = random() * w,
          y = random() * h
        const power = random() ** 7
        const r = (0.18 + 0.79 * power) * dpr
        ctx.fillStyle = i % 4 ? '#deedff' : '#ffe6cc'
        ctx.globalAlpha = 0.13 + 0.71 * power
        ctx.beginPath()
        ctx.arc(x, y, r, 0, Math.PI * 2)
        ctx.fill()
        if (power > 0.93) {
          ctx.globalAlpha = 0.07
          ctx.beginPath()
          ctx.arc(x, y, r * 2.6, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return (
    <>
      <div
        className={s.galaxy}
        style={{ translate: (index - 4) * -2 + '% 0' }}
      />
      <canvas className={s.stars} ref={ref} aria-hidden="true" />
      <canvas className={s.trails} ref={trails} aria-hidden="true" />
    </>
  )
}
