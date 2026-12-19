import { planets } from '../planets'
import s from '../orbit.module.css'

export function Mini({ index }: { index: number }) {
  const p = planets[index]
  return (
    <span
      className={s.mini}
      style={{
        width: p.size,
        backgroundColor: p.color,
        backgroundImage: 'url(' + p.map + ')',
      }}
      data-ring={index === 5}
    />
  )
}

export function Strip({
  active,
  select,
}: {
  active: number
  select: (index: number) => void
}) {
  return (
    <nav className={s.strip} aria-label="Planets">
      {planets.map((planet, i) => (
        <button
          key={planet.name}
          aria-current={i === active ? 'true' : undefined}
          onClick={() => select(i)}
        >
          <div>
            <Mini index={i} />
          </div>
          {planet.name}
        </button>
      ))}
    </nav>
  )
}
