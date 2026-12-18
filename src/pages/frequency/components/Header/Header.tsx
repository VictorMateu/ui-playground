import s from './Header.module.css'
export default function Header() {
  return (
    <header className={s.header}>
      <svg width="51" height="40" viewBox="0 0 51 40" aria-hidden="true">
        {[14, 27, 38, 21, 32, 14].map((height, i) => (
          <rect
            key={i}
            x={i * 8.6}
            y={(40 - height) / 2}
            width="6"
            rx="3"
            height={height}
            fill="currentColor"
          />
        ))}
      </svg>
      <h1>Frequency</h1>
      <div className={s.badge}>SQ–16</div>
      <div className={s.vents} />
      <span className={s.power}>
        <i />
        Power
      </span>
    </header>
  )
}
