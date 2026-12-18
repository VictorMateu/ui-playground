import { useState, useEffect } from 'react'
import s from '../home.module.css'

const clock = new Intl.DateTimeFormat('es-ES', {
  timeZone: 'Europe/Madrid',
  timeStyle: 'medium',
})
function Clock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])
  return <span className={s.clock}>Madrid, ES &nbsp; {clock.format(now)}</span>
}

export default function Header({ openIndex }: { openIndex: () => void }) {
  return (
    <header>
      <div className={s.brand}>
        <svg
          width="42"
          height="34"
          viewBox="0 0 42 34"
          fill="currentColor"
          aria-hidden="true"
        >
          {[0, 10, 20].map((x) => (
            <ellipse
              key={x}
              cx={11 + x}
              cy="17"
              rx="6.8"
              ry="17.5"
              transform={`rotate(27 ${11 + x} 17)`}
            />
          ))}
        </svg>
        UI Playground
      </div>
      <Clock />
      <button className={s.menu} onClick={openIndex}>
        Índice <span className={s.grid} />
      </button>
    </header>
  )
}
