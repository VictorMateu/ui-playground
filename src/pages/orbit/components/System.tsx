import { useEffect, useRef, useState } from 'react'
import { planets, moonCount } from '../planets'
import { Mini } from './Planets'
import s from './System.module.css'

const phases = [-0.68, 2.78, 1.02, 3.98, -0.38, 2.47, 1.38, 5.46]
const radii = [0.165, 0.256, 0.354, 0.449, 0.62, 0.75, 0.86, 0.98]
const tau = Math.PI * 2

function drawPaths(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.clearRect(-w, -h, 2 * w, 2 * h)
  let seed = 92
  const rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  // Draw the asteroid belt once, independently of the simulation clock.
  for (let i = 0; i < 6200; i++) {
    const a = rand() * tau
    const radius = 0.529 + (rand() + rand() + rand() - 1.5) * 0.045
    const size = 0.25 + rand() ** 5 * 1.6
    ctx.fillStyle = '#ffdbac'
    ctx.globalAlpha = 0.08 + rand() * 0.5
    ctx.fillRect(Math.cos(a) * w * radius, Math.sin(a) * h * radius, size, size)
  }
  ctx.globalAlpha = 1
  const glow = ctx.createLinearGradient(-w, 0, w, 0)
  glow.addColorStop(0, '#ffd7af91')
  glow.addColorStop(0.4, '#ffecdb33')
  glow.addColorStop(1, '#87bef89e')
  radii.forEach((r) => {
    ctx.beginPath()
    ctx.ellipse(0, 0, r * w, r * h, 0, 0, tau)
    ctx.lineWidth = 0.95
    ctx.strokeStyle = glow
    ctx.stroke()
  })
}

export default function System({
  visible,
  active,
  select,
}: {
  visible: boolean
  active: number
  select: (i: number) => void
}) {
  const map = useRef<HTMLDivElement>(null)
  const paths = useRef<HTMLCanvasElement>(null)
  const readout = useRef<HTMLOutputElement>(null)

  const days = useRef(0)
  const azimuth = useRef(0)
  const drag = useRef<{ id: number; x: number; width: number } | null>(null)
  const [dragging, setDragging] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [running, setRunning] = useState(
    () => !matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [target, setTarget] = useState<number | null>(null)
  const focus = target ?? active
  const world = planets[focus]
  const tail = useRef<SVGGElement>(null)

  const refresh = useRef(() => {})
  useEffect(() => {
    const box = map.current!,
      canvas = paths.current!,
      ctx = canvas.getContext('2d')!
    const nodes = Array.from(box.querySelectorAll('button'))
    let w = 0,
      h = 0,
      shownDay = -1
    function position() {
      if (!w || !h) return
      nodes.forEach((button, i) => {
        const angle =
          azimuth.current + phases[i] + (days.current * tau) / planets[i].year
        const x = Math.cos(angle) * radii[i] * w,
          y = Math.sin(angle) * radii[i] * h
        const scale = 1 + (0.14 * y) / h
        button.style.transform =
          'translate3d(' + x + 'px,' + y + 'px,0) scale(' + scale + ')'
        // Quantize lighting so slow orbits can reuse the same shadow.
        const light =
          Math.round((Math.atan2(y, x) * 180) / Math.PI) + (i === 5 ? 23 : 0)
        button.style.setProperty('--shadow', light + 'deg')
        button.classList.toggle(s.above, i < 3 && y < 0)
        if (button.dataset.focus === 'true')
          tail.current?.setAttribute(
            'transform',
            'rotate(' + (angle * 180) / Math.PI + ')',
          )
      })
      if (shownDay === Math.floor(days.current)) return
      shownDay = Math.floor(days.current)
      readout.current!.value =
        'Day ' +
        Math.floor(days.current).toLocaleString('en-US', {
          minimumIntegerDigits: 3,
        })
    }
    const observer = new ResizeObserver(() => {
      const ratio = Math.min(2, devicePixelRatio)
      w = box.clientWidth / 2
      h = box.clientHeight / 2
      canvas.width = 2 * w * ratio
      canvas.height = 2 * h * ratio
      ctx.setTransform(ratio, 0, 0, ratio, w * ratio, h * ratio)
      drawPaths(ctx, w, h)
      position()
    })
    observer.observe(box)
    refresh.current = position
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    refresh.current()
  }, [focus])
  useEffect(() => {
    if (!visible || !running || target !== null || dragging) return
    let frame = 0
    let lastFrame = 0
    function tick(now: number) {
      if (lastFrame)
        days.current += (Math.min(64, now - lastFrame) * speed) / 1000
      lastFrame = now
      refresh.current()
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [visible, running, speed, target, dragging])
  return (
    <section
      className={s.system}
      inert={!visible}
      data-visible={visible}
      style={{ '--light': world.color } as React.CSSProperties}
      aria-label="Solar system map"
    >
      <div className={s.title}>
        <b>01 — 08 &nbsp; / &nbsp; SOLAR SYSTEM</b>
        <span>Orbital atlas</span>
        <small>Illustrative positions · Not to scale</small>
      </div>
      <div
        className={s.map}
        ref={map}
        onPointerDown={(e) => {
          if (
            !e.isPrimary ||
            e.button !== 0 ||
            (e.target as Element).closest('button')
          )
            return
          e.currentTarget.setPointerCapture(e.pointerId)
          drag.current = {
            id: e.pointerId,
            x: e.clientX,
            width: e.currentTarget.clientWidth,
          }
          setDragging(true)
        }}
        onPointerMove={(e) => {
          const start = drag.current
          if (!start || start.id !== e.pointerId) return
          azimuth.current += ((e.clientX - start.x) * tau) / start.width
          start.x = e.clientX
          refresh.current()
        }}
        onLostPointerCapture={() => {
          drag.current = null
          setDragging(false)
        }}
      >
        <canvas ref={paths} />
        <svg
          className={s.track}
          aria-hidden="true"
          viewBox="-100 -100 200 200"
          preserveAspectRatio="none"
        >
          <circle
            r={radii[focus] * 100}
            fill="none"
            stroke="currentColor"
            strokeOpacity=".58"
            vectorEffect="non-scaling-stroke"
          />
          <defs>
            <linearGradient id="orbital-tail" x1="0" x2="0" y1="0" y2="1">
              <stop stopColor="currentColor" stopOpacity="0" />
              <stop offset="1" stopColor="currentColor" />
            </linearGradient>
          </defs>
          <g ref={tail}>
            <path
              d="M 0 -100 A 100 100 0 0 1 100 0"
              transform={'scale(' + radii[focus] + ')'}
              fill="none"
              stroke="url(#orbital-tail)"
              strokeWidth="2.5"
              vectorEffect="non-scaling-stroke"
            />
          </g>
        </svg>
        <div className={s.sun}>
          <div />
        </div>
        {planets.map((p, i) => (
          <button
            key={p.name}
            aria-label={p.name}
            data-focus={focus === i}
            onPointerEnter={() => setTarget(i)}
            onPointerLeave={() => setTarget(null)}
            onFocus={() => setTarget(i)}
            onBlur={() => setTarget(null)}
            onClick={() => {
              setTarget(null)
              select(i)
            }}
          >
            <Mini index={i} />
            <span className={s.label}>
              {p.name}
              {focus === i && <small>{moonCount(p.moons.length)}</small>}
            </span>
          </button>
        ))}
      </div>
      <div className={s.telemetry}>
        <b>
          0{focus + 1} &nbsp; / &nbsp; {world.kind}
        </b>
        <strong>{world.name}</strong>
        <span>
          {world.distance.toLocaleString('en-US')} million km from the Sun ·{' '}
          {moonCount(world.moons.length)}
        </span>
      </div>
      <div className={s.controls}>
        <button
          aria-label={running ? 'Pause simulation' : 'Play simulation'}
          onClick={() => setRunning(!running)}
        >
          <svg width="16" viewBox="0 0 16 16" fill="currentColor">
            <path d={running ? 'M3 2h3v12H3zm7 0h3v12h-3z' : 'M3 1v14l11-7z'} />
          </svg>
        </button>
        <output aria-live="off" ref={readout}>
          Day 000
        </output>
        <div>
          {[1, 10, 100].map((n) => (
            <button
              key={n}
              aria-pressed={speed === n}
              onClick={() => setSpeed(n)}
            >
              {n}×
            </button>
          ))}
        </div>
        <button
          aria-label="Reset simulation"
          onClick={() => {
            days.current = 0
            azimuth.current = 0
            refresh.current()
            setSpeed(1)
          }}
        >
          ↺
        </button>
      </div>
      <div className={s.turn}>
        <button
          aria-label="Rotate map left"
          onClick={() => {
            azimuth.current -= tau / 16
            refresh.current()
          }}
        >
          ‹
        </button>
        Drag to orbit
        <button
          aria-label="Rotate map right"
          onClick={() => {
            azimuth.current += tau / 16
            refresh.current()
          }}
        >
          ›
        </button>
      </div>
      <p>1× = 1 Earth day per second</p>
    </section>
  )
}
