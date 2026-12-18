import s from './Dial.module.css'
import { useRef, type PointerEvent } from 'react'

function pointerAngle(e: PointerEvent<HTMLDivElement>) {
  const bounds = e.currentTarget.getBoundingClientRect()
  const x = e.clientX - bounds.left - bounds.width / 2
  const y = e.clientY - bounds.top - bounds.height / 2
  // Ignore tiny movements near the shaft, where the angle is unstable.
  if (Math.hypot(x, y) < bounds.width * 0.1) return null
  return (Math.atan2(y, x) * 180) / Math.PI
}

export default function Dial({
  label,
  value,
  min = 0,
  max = 100,
  change,
}: {
  label: string
  value: number
  min?: number
  max?: number
  change: (n: number) => void
}) {
  const input = useRef<HTMLInputElement>(null)
  const drag = useRef<{ previous: number | null; angle: number } | null>(null)
  const angle = ((value - min) / (max - min)) * 270 - 135
  return (
    <div className={s.dial}>
      <div className={s.scale}>
        {Array.from({ length: 25 }, (_, i) => (
          <i
            key={i}
            style={{ transform: 'rotate(' + (i * 11.25 - 135) + 'deg)' }}
          />
        ))}
        <div
          className={s.knob}
          style={{ transform: 'rotate(' + angle + 'deg)' }}
        >
          <i />
        </div>
        <input
          ref={input}
          type="range"
          min={min}
          max={max}
          value={value}
          aria-label={label}
          onChange={(e) => change(Number(e.currentTarget.value))}
        />
        <div
          className={s.drag}
          aria-hidden="true"
          onPointerDown={(e) => {
            if (!e.isPrimary || e.button !== 0) return
            e.preventDefault()
            input.current?.focus({ preventScroll: true })
            e.currentTarget.setPointerCapture(e.pointerId)
            drag.current = { previous: pointerAngle(e), angle }
          }}
          onLostPointerCapture={() => {
            drag.current = null
          }}
          onPointerMove={(e) => {
            const dial = drag.current
            if (!dial || !e.currentTarget.hasPointerCapture(e.pointerId)) return
            const next = pointerAngle(e)
            const previous = dial.previous
            dial.previous = next
            if (next === null || previous === null) return
            // Take the short arc across the -180° / +180° boundary.
            const delta = ((next - previous + 540) % 360) - 180
            dial.angle = Math.max(-135, Math.min(135, dial.angle + delta))
            const result = Math.round(
              min + ((dial.angle + 135) / 270) * (max - min),
            )
            change(result)
          }}
        />
      </div>
      <span>{label}</span>
      <output>
        {value}
        {min === 0 ? '%' : ''}
      </output>
    </div>
  )
}
