import { useId, useRef, useState } from 'react'
import { planets } from '../planets'
import { Mini } from './Planets'
import s from './Comparison.module.css'

export default function Comparison({
  index,
  value,
  onChange,
}: {
  index: number
  value: number
  onChange: (i: number) => void
}) {
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const id = useId()
  const options = planets.map((_, i) => i).filter((i) => i !== index)
  function close() {
    setOpen(false)
    trigger.current?.focus()
  }
  return (
    <div
      className={s.picker}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false)
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) {
          e.stopPropagation()
          close()
          return
        }
        if (open && ['ArrowLeft', 'ArrowRight'].includes(e.key)) {
          e.stopPropagation()
          return
        }
        if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return
        e.preventDefault()
        if (!open) {
          setOpen(true)
          return
        }
        const buttons = Array.from(
          e.currentTarget.querySelectorAll<HTMLButtonElement>('[role=option]'),
        )
        const pos = buttons.indexOf(e.target as HTMLButtonElement)
        const next =
          e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? buttons.length - 1
              : (pos + (e.key === 'ArrowDown' ? 1 : -1) + buttons.length) %
                buttons.length
        buttons[next].focus()
      }}
    >
      <button
        ref={trigger}
        className={s.trigger}
        aria-haspopup="listbox"
        aria-controls={open ? id : undefined}
        aria-expanded={open}
        aria-label={'Compare with ' + planets[value].name}
        onClick={() => setOpen(!open)}
      >
        <i>
          <Mini index={value} />
        </i>
        {planets[value].name}
        <svg
          width="12"
          height="8"
          viewBox="0 0 12 8"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <path d="M1 1l5 5 5-5" />
        </svg>
      </button>
      {open && (
        <div
          id={id}
          role="listbox"
          aria-label="Comparison planet"
          className={s.list}
        >
          {options.map((i) => (
            <button
              key={i}
              role="option"
              onMouseDown={(e) => e.preventDefault()}
              aria-selected={value === i}
              autoFocus={value === i}
              tabIndex={value === i ? 0 : -1}
              onClick={() => {
                onChange(i)
                close()
              }}
            >
              <i>
                <Mini index={i} />
              </i>
              {planets[i].name}
              {value === i && <span aria-hidden="true">✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
