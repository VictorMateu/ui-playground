import s from '../home.module.css'

export default function Header({ openIndex }: { openIndex: () => void }) {
  return (
    <header className={s.header}>
      <div className={s.brand}>
        <svg width="36" height="36" viewBox="-20 -20 40 40" aria-hidden="true">
          {Array.from({ length: 12 }, (_, i) => (
            <path
              key={i}
              d="M0 -5V-19"
              transform={`rotate(${i * 30})`}
              stroke="currentColor"
              strokeWidth="3.7"
            />
          ))}
        </svg>
        UI Playground
      </div>
      <a
        href="https://github.com/VictorMateu/ui-playground"
        target="_blank"
        rel="noreferrer"
      >
        GitHub ↗
      </a>
      <button className={s.menu} onClick={openIndex}>
        Index{' '}
        <svg width="18" height="12" aria-hidden="true">
          <path d="M0 3h18M0 9h18" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </button>
    </header>
  )
}
