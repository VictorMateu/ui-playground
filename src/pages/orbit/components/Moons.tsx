import { useEffect, useRef, useState } from 'react'
import { planets, moonSource, moonCount } from '../planets'
import s from './Moons.module.css'

export default function Moons({
  index,
  dismiss,
}: {
  index: number
  dismiss: () => void
}) {
  const { name, moons, map } = planets[index]
  const list = useRef<HTMLDivElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(
    name === 'Saturn' ? 'Titan' : moons[0].name,
  )
  const normalize = (text: string) => text.toLowerCase().replace(/\s/g, '')
  const search = normalize(query)
  const matches = moons.filter((m) =>
    normalize([m.name, m.code, m.year].join(' ')).includes(search),
  )
  const current = matches.find((m) => m.name === selected) ?? matches[0]
  useEffect(() => {
    dialog.current?.showModal()
  }, [])
  return (
    <dialog
      ref={dialog}
      className={s.dialog}
      aria-label={name + ' moons'}
      onClose={dismiss}
      onClick={(e) => {
        if (e.target === dialog.current) dialog.current.close()
      }}
    >
      <div className={s.layout}>
        <button
          className={s.close}
          aria-label="Close moons"
          onClick={() => dialog.current?.close()}
        >
          ×
        </button>
        <section className={s.scene}>
          <header>
            <span>Natural satellites</span>
            <h2>
              {name} · {moonCount(moons.length)}
            </h2>
          </header>
          <div className={s.orbits} aria-hidden="true">
            <div
              className={s.planet}
              style={{ backgroundImage: 'url(' + map + ')' }}
              data-ring={name === 'Saturn'}
            />
            <svg viewBox="-110 -110 220 220">
              {[54, 67, 80, 93, 106].map((r) => (
                <circle
                  key={r}
                  r={r}
                  stroke="#ffffff26"
                  strokeWidth=".45"
                  fill="none"
                />
              ))}
              {moons.map((m, i) => {
                const r = 54 + (i % 5) * 13
                const population = Math.ceil((moons.length - (i % 5)) / 5)
                const a =
                  (Math.floor(i / 5) * Math.PI * 2) / population +
                  (i % 5) * 2.39996 -
                  0.8
                const active = m === current
                return (
                  <g
                    key={m.name}
                    className={s.dot}
                    onClick={() => {
                      setSelected(m.name)
                      setQuery('')
                      requestAnimationFrame(() =>
                        list.current
                          ?.querySelector('[aria-pressed=true]')
                          ?.scrollIntoView({ block: 'nearest' }),
                      )
                    }}
                    transform={
                      'translate(' +
                      r * Math.cos(a) +
                      ' ' +
                      r * Math.sin(a) +
                      ')'
                    }
                  >
                    <title>{m.name}</title>
                    <circle r="4" fill="transparent" />
                    {active && (
                      <circle
                        r="5"
                        stroke="currentColor"
                        strokeWidth=".65"
                        fill="none"
                      />
                    )}
                    <circle
                      r={active ? 2.45 : moons.length < 20 ? 1.8 : 1.02}
                      fill={active ? 'currentColor' : 'white'}
                      opacity={active ? 1 : 0.64}
                    />
                  </g>
                )
              })}
            </svg>
          </div>
          <div className={s.caption} aria-live="polite">
            {current && (
              <>
                <strong>{current.name}</strong>
                <div>
                  {current.year
                    ? 'First observed in ' + current.year
                    : 'Known since antiquity'}
                  {current.code ? ' · ' + current.code : ''}
                </div>
              </>
            )}
          </div>
          <small>Illustrative layout · Not to scale</small>
        </section>
        <section className={s.catalog}>
          <h3>Moon catalog</h3>
          {moons.length > 2 && (
            <input
              type="search"
              aria-label="Find a moon"
              placeholder="Name, designation or year"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          )}
          <div ref={list} className={s.list} key={query}>
            {matches.map((m) => (
              <button
                key={m.name}
                aria-pressed={m === current}
                onClick={() => setSelected(m.name)}
              >
                <i />
                {m.name}
                <span>{m.year ?? '—'}</span>
              </button>
            ))}
            {!matches.length && (
              <p>No moons found. Try another name or year.</p>
            )}
          </div>
          <a href={moonSource} target="_blank" rel="noreferrer">
            JPL · Discovery records ↗
          </a>
        </section>
      </div>
    </dialog>
  )
}
