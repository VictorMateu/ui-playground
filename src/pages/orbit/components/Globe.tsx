import { useEffect, useRef, useState } from 'react'
import { createRenderer, diameter, type View } from '../renderer'
import { planets } from '../planets'
import s from '../orbit.module.css'

export default function Globe({
  index,
  system,
  measuring,
  paused,
  zoom,
}: {
  index: number
  system: boolean
  measuring: boolean
  paused: boolean
  zoom: number
}) {
  const fromAtlas = useRef(false)
  const ruler = useRef<HTMLDivElement>(null)
  const ref = useRef<HTMLCanvasElement>(null)
  const settings = useRef({ paused, zoom })
  const wake = useRef(() => {})
  const [fallback, setFallback] = useState(false)
  const travel = useRef<(id: number) => void>(() => {})
  useEffect(() => {
    const el = ref.current!
    const renderer = createRenderer(el)
    if (!renderer) {
      setFallback(true)
      return
    }
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    let width = 0,
      height = 0,
      frame = 0,
      last = 0,
      start = 0,
      direction = 1
    let view: View | undefined, old: View | undefined
    let previous: PointerEvent | undefined
    let request: AbortController | undefined
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(tick)
    }
    travel.current = async (id) => {
      const direct = fromAtlas.current
      request?.abort()
      if (direct) {
        view = old = undefined
        renderer.clear()
      }
      const controller = (request = new AbortController())
      try {
        await renderer.load(id, controller.signal)
      } catch {
        if (!controller.signal.aborted) setFallback(true)
        return
      }
      if (controller.signal.aborted) return
      setFallback(false)
      old = reduced || direct ? undefined : view
      const delta = id - (view?.index ?? id)
      direction = Math.sign(Math.abs(delta) > 4 ? -delta : delta) || 1
      view = {
        index: id,
        longitude: id === 2 ? 0.06 : 0.32,
        tilt: id === 5 ? 0.32 : 0.12,
        roll: id === 5 ? 0.38 : id === 6 ? 1.32 : 0.17,
        scale: settings.current.zoom,
      }
      renderer.retain(id, old?.index)
      start = direct ? performance.now() - 700 : performance.now()
      previous = undefined
      queue()
    }
    function tick(now: number) {
      frame = 0
      if (!view || !renderer) return
      const dt = Math.max(0, Math.min(48, now - last))
      last = now
      const { paused, zoom } = settings.current
      if (!paused && !previous) view.longitude += dt * 0.000014
      view.scale = reduced
        ? zoom
        : view.scale + (zoom - view.scale) * (1 - Math.exp(-dt / 88))
      const t = reduced
        ? 1
        : Math.max(0, Math.min(1, (now - start) / (old ? 990 : 700)))
      if (ruler.current) {
        ruler.current.style.width =
          diameter(view.index, width, height) * view.scale + 'px'
        ruler.current.style.opacity =
          view.index === Number(ruler.current.dataset.index)
            ? String(Math.max(0, 5 * t - 4))
            : '0'
      }
      renderer.clear()
      if (old && t < 1) {
        // Depart along the tangent before the next sphere moves into focus.
        const exit = Math.min(1, t / 0.64)
        renderer.draw(
          old,
          -direction * 0.52 * exit ** 1.8,
          1 - exit ** 1.5,
          1 - 0.58 * exit,
        )
      }
      const u = old ? Math.max(0, (t - 0.15) / 0.85) : t
      const remaining = (1 - u) ** 3
      renderer.draw(
        view,
        direction * (old ? 0.43 : 0.09) * remaining,
        Math.min(1, u * 2.7),
        1 - (old ? 0.64 : 0.29) * remaining,
      )
      if (t >= 1 && old) {
        old = undefined
        renderer.retain(view.index)
      }
      if (
        t < 1 ||
        (!paused && !previous) ||
        Math.abs(zoom - view.scale) > 0.001
      )
        queue()
    }
    wake.current = queue
    const observer = new ResizeObserver(() => {
      width = el.clientWidth
      height = el.clientHeight
      renderer.resize()
      queue()
    })
    observer.observe(el)
    function rotate(dx: number, dy: number) {
      if (!view) return
      const rings = view.index === 5
      view.longitude -= dx * 0.00072
      view.tilt = Math.max(
        rings ? 0.055 : -1.45,
        Math.min(rings ? 1.05 : 1.45, view.tilt - dy * 0.004),
      )
      if (rings || view.index === 6) view.roll += dx * 0.002
      queue()
    }
    el.onpointerdown = (e) => {
      if (!e.isPrimary) return
      el.setPointerCapture(e.pointerId)
      previous = e
    }
    el.onpointermove = (e) => {
      if (previous?.pointerId !== e.pointerId) return
      rotate(e.clientX - previous.clientX, e.clientY - previous.clientY)
      previous = e
    }
    el.onlostpointercapture = () => {
      previous = undefined
      queue()
    }
    el.onkeydown = (e) => {
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key))
        return
      e.preventDefault()
      e.stopPropagation()
      rotate(
        e.key === 'ArrowLeft' ? -32 : e.key === 'ArrowRight' ? 32 : 0,
        e.key === 'ArrowUp' ? -24 : e.key === 'ArrowDown' ? 24 : 0,
      )
    }
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      el.onpointerdown =
        el.onpointermove =
        el.onlostpointercapture =
        el.onkeydown =
          null
      request?.abort()
      renderer.dispose()
    }
  }, [])
  useEffect(() => {
    settings.current = { paused, zoom }
    wake.current()
  }, [paused, zoom, measuring])
  useEffect(() => {
    travel.current(index)
  }, [index])
  useEffect(() => {
    fromAtlas.current = system
  }, [system])
  const planet = planets[index]
  return (
    <div className={s.globe}>
      <canvas
        ref={ref}
        hidden={fallback}
        tabIndex={0}
        aria-label={planet.name + '. Drag or use arrow keys to rotate.'}
      />
      {measuring && !fallback && (
        <div
          aria-hidden="true"
          key={index}
          data-index={index}
          ref={ruler}
          className={s.ruler}
        >
          <span>&Oslash; {planet.diameter.toLocaleString('en-US')} km</span>
        </div>
      )}
      {fallback && (
        <div
          className={s.fallback}
          style={{ backgroundImage: 'url(' + planet.map + ')', scale: zoom }}
        />
      )}
    </div>
  )
}
