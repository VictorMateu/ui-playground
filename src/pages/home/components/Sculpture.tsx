import { useEffect, useRef } from 'react'
import styles from '../home.module.css'

import vertex from '../shaders/vertex.glsl?raw'
import fragment from '../shaders/fragment.glsl?raw'

export default function Sculpture({
  shape,
  paused,
  onUnavailable,
}: {
  shape: number
  paused: boolean
  onUnavailable: (value: false) => void
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const redraw = useRef(() => {})
  const settings = useRef({ shape, paused })
  useEffect(() => {
    settings.current = { shape, paused }
    redraw.current()
  }, [shape, paused])

  useEffect(() => {
    const el = canvas.current!
    const gl = el.getContext('webgl2', { antialias: true, alpha: true })
    if (!gl) return onUnavailable(false)
    const program = gl.createProgram()!
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(type)!
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      gl.attachShader(program, shader)
      gl.deleteShader(shader)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(program))
      gl.deleteProgram(program)
      return onUnavailable(false)
    }
    gl.useProgram(program)
    gl.enable(gl.DEPTH_TEST)
    const angle = gl.getUniformLocation(program, 'angle')
    const model = gl.getUniformLocation(program, 'shape')
    let x = 0,
      y = 0,
      time = 0,
      frame = 0,
      last = 0
    let previous: PointerEvent | undefined
    function draw(now: number) {
      const { shape, paused } = settings.current
      if (!paused && !previous) time += Math.min(50, now - last) * 0.001
      last = now
      gl!.uniform3f(
        angle,
        x + 0.16 * Math.sin(time * 0.7),
        y + 0.28 * Math.sin(time * 0.49),
        0.31 + time * 0.105,
      )
      gl!.uniform1i(model, shape)
      gl!.clear(gl!.COLOR_BUFFER_BIT | gl!.DEPTH_BUFFER_BIT)
      gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, 400 * 162)
      frame = paused || previous ? 0 : requestAnimationFrame(draw)
    }
    const refresh = () => {
      if (!frame) frame = requestAnimationFrame(draw)
    }
    const resize = new ResizeObserver(() => {
      el.width = el.height = Math.min(1600, el.clientWidth * devicePixelRatio)
      gl.viewport(0, 0, el.width, el.height)
      refresh()
    })
    resize.observe(el)
    el.onpointerdown = (e) => {
      el.setPointerCapture(e.pointerId)
      previous = e
    }
    el.onpointermove = (e) => {
      if (!previous || previous.pointerId !== e.pointerId) return
      x += (e.clientY - previous.clientY) * 0.009
      y += (e.clientX - previous.clientX) * 0.009
      previous = e
      refresh()
    }
    el.onlostpointercapture = () => {
      previous = undefined
      refresh()
    }
    el.onkeydown = (e) => {
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key))
        return
      e.preventDefault()
      x += e.key === 'ArrowUp' ? -0.2 : e.key === 'ArrowDown' ? 0.2 : 0
      y += e.key === 'ArrowLeft' ? -0.2 : e.key === 'ArrowRight' ? 0.2 : 0
      refresh()
    }
    redraw.current = refresh
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      redraw.current = () => {}
      el.onpointerdown =
        el.onpointermove =
        el.onlostpointercapture =
        el.onkeydown =
          null
      gl.deleteProgram(program)
    }
  }, [onUnavailable])

  return (
    <canvas
      ref={canvas}
      tabIndex={0}
      className={styles.art}
      aria-label="Escultura 3D. Arrastra o usa las flechas para girar."
    />
  )
}
