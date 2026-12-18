import { useLayoutEffect, useRef } from 'react'
import { paint, paintReflection, scenes } from '../landscape'
import s from '../home.module.css'

function Scenery({ scene }: { scene: number }) {
  const sky = useRef<HTMLDivElement>(null)
  const land = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const timers: number[] = []
    function render(index: number) {
      const canvas = land.current!.children[index] as HTMLCanvasElement
      const background = sky.current!.children[index] as HTMLCanvasElement
      const scale = Math.min(
        devicePixelRatio,
        2200 / canvas.clientWidth,
        1500 / canvas.clientHeight,
      )
      const width = Math.round(canvas.clientWidth * scale)
      const height = Math.round(canvas.clientHeight * scale)
      if (
        !width ||
        !height ||
        (canvas.width === width && canvas.height === height)
      )
        return
      canvas.width = background.width = width
      canvas.height = background.height = height
      paint(canvas, background, index)
    }
    function prepare() {
      timers.forEach(clearTimeout)
      timers.length = 0
      render(scene)
      scenes.forEach((_, i) => {
        if (i !== scene)
          timers.push(window.setTimeout(() => render(i), 90 * (i + 1)))
      })
    }
    prepare()
    let resizeTimer: number
    const resize = () => {
      clearTimeout(resizeTimer)
      resizeTimer = window.setTimeout(prepare, 150)
    }
    window.addEventListener('resize', resize)
    return () => {
      clearTimeout(resizeTimer)
      timers.forEach(clearTimeout)
      window.removeEventListener('resize', resize)
    }
  }, [scene])

  const layers = scenes.map(({ name }, i) => (
    <canvas
      key={name}
      width={0}
      height={0}
      className={s.sky}
      style={{ opacity: i === scene ? 1 : 0 }}
    />
  ))
  return (
    <>
      <div ref={sky} className={s.layers}>
        {layers}
      </div>
      <Sun scene={scene} />
      <div ref={land} className={s.layers}>
        {layers}
      </div>
      <Reflection scene={scene} />
    </>
  )
}

function Reflection({ scene }: { scene: number }) {
  const water = useRef<HTMLCanvasElement>(null)
  useLayoutEffect(() => {
    paintReflection(water.current!)
  }, [])
  return (
    <div
      className={s.light}
      style={{
        transform: 'translateX(' + scenes[scene].x + '%)',
        color: scenes[scene].glow,
      }}
    >
      <div className={s.reflection}>
        <canvas width="560" height="340" ref={water} />
      </div>
    </div>
  )
}
function Sun({ scene }: { scene: number }) {
  const { x, y, sun, glow } = scenes[scene]
  const disc = useRef<HTMLDivElement>(null)

  const last = useRef(scene)

  useLayoutEffect(() => {
    const el = disc.current!
    if (last.current === scene) return
    last.current = scene
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const from = getComputedStyle(el).transform
    el.getAnimations().forEach((animation) => animation.cancel())
    el.animate(
      [
        { transform: from },
        { transform: 'translateY(-3.2vh)', offset: 0.42 },
        { transform: 'translateY(0)' },
      ],
      { duration: 680, easing: 'ease-in-out' },
    )
  }, [scene])
  return (
    <div
      className={s.light}
      style={{ transform: 'translateX(' + x + '%)', color: glow }}
    >
      <div className={s.orbit} style={{ transform: 'translateY(' + y + '%)' }}>
        <div ref={disc} className={s.arc}>
          <div className={s.disc} style={{ backgroundColor: sun }} />
        </div>
      </div>
    </div>
  )
}

export default function Landscape({ scene }: { scene: number }) {
  return (
    <div className={s.view} aria-hidden="true">
      <Scenery scene={scene} />
      <div className={s.birds}>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <svg
            key={i}
            style={{
              left: [0, 14, 34, 41, 58, 77, 98][i] + '%',
              top: [40, 13, 35, 69, 55, 10, 26][i] + '%',
              animationDelay: -i * 0.6 + 's',
            }}
            width={i % 3 === 0 ? 17 : 11}
            viewBox="0 0 30 12"
          >
            <path d="M0 1Q11 2 15 8Q20 0 30 0Q20 3 15 12Q10 5 0 1" />
          </svg>
        ))}
      </div>
    </div>
  )
}
