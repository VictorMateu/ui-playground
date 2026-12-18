import { useEffect, useRef, type RefObject } from 'react'
import { finishes, type Model } from '../model'
import { createMesh } from '../mesh'
import s from '../forma.module.css'

type Props = {
  model: Model
  spinning: boolean
  onUnavailable: () => void
  controlsRef: RefObject<ViewerActions | null>
}
export type ViewerActions = {
  reset: () => void
  save: () => void
  snapshot: ReturnType<typeof createMesh>['snapshot']
}

export default function Viewer({
  model,
  spinning,
  controlsRef,
  onUnavailable,
}: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const state = useRef({ model, spinning })
  const refresh = useRef(() => {})
  useEffect(() => {
    state.current = { model, spinning }
    refresh.current()
  }, [model, spinning])

  useEffect(() => {
    const el = canvas.current!
    const gl = el.getContext('webgl2', { antialias: true, alpha: true })
    if (!gl) return onUnavailable()
    let mesh: ReturnType<typeof createMesh>
    try {
      mesh = createMesh(gl)
    } catch (error) {
      console.error(error)
      return onUnavailable()
    }
    let pitch = 0,
      yaw = 0,
      frame = 0,
      last = 0,
      dx = 0,
      dy = 0
    let pointer: PointerEvent | undefined
    const render = () => {
      const m = state.current.model
      mesh.render(m, pitch, yaw, finishes[m.finish].rgb)
    }
    const tick = (now: number) => {
      frame = 0
      const dt = last ? Math.min(80, now - last) : 0
      last = now
      if (!pointer) {
        yaw += dt * (dx + (state.current.spinning ? 0.00032 : 0))
        pitch += dy * dt
        const friction = Math.exp(-dt / 145)
        dx *= friction
        dy *= friction
      }
      render()
      if (!pointer && (state.current.spinning || Math.hypot(dx, dy) > 0.00002))
        requestDraw()
      else last = 0
    }
    const requestDraw = () => {
      if (!frame) frame = requestAnimationFrame(tick)
    }
    const resetClock = () => {
      last = 0
    }
    document.addEventListener('visibilitychange', resetClock)
    refresh.current = requestDraw
    controlsRef.current = {
      reset() {
        yaw = pitch = dx = dy = 0
        requestDraw()
      },
      snapshot() {
        render()
        return mesh.snapshot()
      },
      save() {
        render()
        const a = document.createElement('a')
        a.href = el.toDataURL('image/png')
        a.download = 'forma.png'
        a.click()
      },
    }
    const observer = new ResizeObserver(() => {
      el.width = el.height = Math.min(
        2048,
        Math.round(el.clientWidth * Math.max(devicePixelRatio, 1.5)),
      )
      gl.viewport(0, 0, el.width, el.height)
      requestDraw()
    })
    observer.observe(el)
    el.onpointerdown = (e) => {
      if (!e.isPrimary) return
      el.setPointerCapture(e.pointerId)
      pointer = e
      dx = dy = 0
    }
    el.onpointermove = (e) => {
      if (!pointer || pointer.pointerId !== e.pointerId) return
      const speed = 4 / el.clientWidth
      const x = (e.clientX - pointer.clientX) * speed
      const y = (e.clientY - pointer.clientY) * speed
      const elapsed = Math.max(12, e.timeStamp - pointer.timeStamp)
      yaw += x
      pitch += y
      dx = x / elapsed
      dy = y / elapsed
      pointer = e
      requestDraw()
    }
    el.onlostpointercapture = (e) => {
      if (!pointer || e.pointerId !== pointer.pointerId) return
      if (
        e.timeStamp - pointer.timeStamp > 70 ||
        matchMedia('(prefers-reduced-motion: reduce)').matches
      )
        dx = dy = 0
      pointer = undefined
      requestDraw()
    }
    el.onkeydown = (e) => {
      if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key))
        return
      e.preventDefault()
      yaw += e.key === 'ArrowRight' ? 0.2 : e.key === 'ArrowLeft' ? -0.2 : 0
      pitch += e.key === 'ArrowDown' ? 0.2 : e.key === 'ArrowUp' ? -0.2 : 0
      requestDraw()
    }
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange', resetClock)
      observer.disconnect()
      el.onpointerdown =
        el.onpointermove =
        el.onlostpointercapture =
        el.onkeydown =
          null
      controlsRef.current = null
      refresh.current = () => {}
      mesh.dispose()
    }
  }, [controlsRef, onUnavailable])
  return (
    <canvas
      className={s.art}
      ref={canvas}
      tabIndex={0}
      aria-label="3D sculpture. Drag or use arrow keys to rotate."
    />
  )
}
