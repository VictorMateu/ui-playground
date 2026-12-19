import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { routes } from '../../routes'
import Globe from './components/Globe'
import Stars from './components/Stars'
import System from './components/System'
import Facts from './components/Facts'
import { Strip } from './components/Planets'
import Moons from './components/Moons'
import { planets, moonCount, moonSource } from './planets'
import s from './orbit.module.css'

export default function Orbit() {
  const [active, setActive] = useState(5)
  const [system, setSystem] = useState(false)
  const [paused, setPaused] = useState(
    () => matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [zoom, setZoom] = useState(1)
  const [details, setDetails] = useState(false)
  const [moonsOpen, setMoonsOpen] = useState(false)
  const info = useRef<HTMLDialogElement>(null)
  const p = planets[active]
  function select(i: number) {
    setActive((i + planets.length) % planets.length)
    setZoom(1)
    setSystem(false)
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        e.defaultPrevented ||
        moonsOpen ||
        info.current?.open ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey
      )
        return
      if (e.key === 'ArrowRight') select(active + 1)
      if (e.key === 'ArrowLeft') select(active - 1)
      if (e.key === 'Escape') {
        setDetails(false)
        setZoom(1)
        setSystem(false)
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [active, moonsOpen])
  return (
    <main
      className={s.page}
      data-details={details}
      data-system={system}
      style={{ '--accent': p.color } as React.CSSProperties}
    >
      <Stars index={active} system={system} />
      <header className={s.header}>
        <div className={s.brand}>
          <svg
            width="50"
            height="44"
            viewBox="0 0 52 44"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden="true"
          >
            <circle cx="26" cy="22" r="15" />
            <ellipse
              cx="26"
              cy="22"
              rx="26"
              ry="7"
              transform="rotate(-32 26 22)"
            />
            <circle cx="46" cy="6" r="2" fill="currentColor" />
          </svg>
          Orbit
        </div>
        <div className={s.mode}>
          <button aria-pressed={!system} onClick={() => setSystem(false)}>
            <svg viewBox="0 0 20 20">
              <circle cx="10" cy="10" r="7" />
              <path d="M10 3a7 7 0 0 1 0 14Z" fill="currentColor" />
            </svg>
            Planet
          </button>
          <button aria-pressed={system} onClick={() => setSystem(true)}>
            <svg viewBox="0 0 20 20">
              <circle cx="10" cy="10" r="2" />
              <circle cx="10" cy="10" r="8" />
              <circle cx="16" cy="5" r="1.7" fill="currentColor" />
            </svg>
            System
          </button>
        </div>
        <div className={s.links}>
          <Link to="/">← Playground</Link>
          <button
            aria-label="Other pages and credits"
            onClick={() => info.current?.showModal()}
          >
            <svg viewBox="0 0 16 16" width="16" fill="currentColor">
              <path d="M0 0h6v6H0zm10 0h6v6h-6zM0 10h6v6H0zm10 0h6v6h-6z" />
            </svg>
          </button>
        </div>
      </header>
      <Globe
        index={active}
        system={system}
        paused={paused || system || moonsOpen}
        measuring={details && !system && zoom <= 1}
        zoom={details ? zoom * 1.14 : zoom}
      />
      <System visible={system} active={active} select={select} />
      {!system && (
        <>
          <section className={s.copy} aria-live="polite">
            <div className={s.tag}>
              0{active + 1} <i /> {p.kind}
            </div>
            <h1 key={p.name} className={p.name.length > 6 ? s.long : undefined}>
              {p.name}
            </h1>
            {details ? (
              <Facts index={active} />
            ) : (
              <p key={'copy-' + p.name}>{p.description}</p>
            )}
            <div className={s.actions}>
              <button
                className={s.details}
                aria-expanded={details}
                onClick={() => setDetails(!details)}
              >
                {details ? 'Overview' : 'Planet facts'}{' '}
                <span>{details ? '−' : '+'}</span>
              </button>
              {p.moons.length ? (
                <button
                  className={s.moons}
                  aria-haspopup="dialog"
                  onClick={() => setMoonsOpen(true)}
                >
                  <svg
                    width="19"
                    height="19"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="9" strokeDasharray="42 16" />
                    <circle cx="12" cy="12" r="4" fill="currentColor" />
                    <circle cx="20" cy="7" r="2" fill="currentColor" />
                  </svg>
                  {moonCount(p.moons.length)}
                </button>
              ) : (
                <span className={s.empty}>No moons</span>
              )}
            </div>
          </section>
          {moonsOpen && (
            <Moons index={active} dismiss={() => setMoonsOpen(false)} />
          )}
          <aside className={s.tools}>
            <button
              aria-label="Zoom in"
              disabled={zoom >= 1.55}
              onClick={() => setZoom(Math.min(1.55, zoom + 0.275))}
            >
              +
            </button>
            <button
              aria-label="Zoom out"
              disabled={zoom <= 0.725}
              onClick={() => setZoom(Math.max(0.725, zoom - 0.275))}
            >
              −
            </button>
            <button
              aria-label={paused ? 'Resume rotation' : 'Pause rotation'}
              onClick={() => setPaused(!paused)}
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 16 16"
                fill="currentColor"
              >
                <path
                  d={paused ? 'M3 1v14l11-7z' : 'M3 2h3v12H3zm7 0h3v12h-3z'}
                />
              </svg>
            </button>
          </aside>
          <div className={s.hint} hidden={zoom > 1 || details}>
            <svg
              width="26"
              height="20"
              viewBox="0 0 28 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.3"
            >
              <path d="M7 14C-2 12 0 5 14 5S32 15 13 15l4-4m-4 4 4 4" />
              <circle cx="14" cy="9" r="1.6" fill="currentColor" />
            </svg>
            Drag to rotate
          </div>
        </>
      )}
      {!system && <Strip active={active} select={select} />}
      <dialog
        ref={info}
        className={s.dialog}
        aria-label="Playground and credits"
        onClick={(e) => {
          if (e.target === info.current) info.current.close()
        }}
      >
        <div>
          <button aria-label="Close" onClick={() => info.current?.close()}>
            ×
          </button>
          <h2>Playground</h2>
          {routes
            .filter((r) => r.path !== '/orbit')
            .map((r) => (
              <Link key={r.path} to={r.path}>
                {r.title} ↗
              </Link>
            ))}
          <p>
            Planet maps by{' '}
            <a
              href="https://www.solarsystemscope.com/textures/"
              target="_blank"
              rel="noreferrer"
            >
              Solar System Scope
            </a>{' '}
            ·{' '}
            <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>
            . Lighting and rings rendered in Orbit.
          </p>
          <p>
            Data from the{' '}
            <a href="https://nssdc.gsfc.nasa.gov/planetary/factsheet/">
              NASA Planetary Fact Sheet
            </a>
            . Moon discoveries from{' '}
            <a href={moonSource}>JPL Solar System Dynamics</a>. Sizes, motion
            and positions are illustrative.
          </p>
        </div>
      </dialog>
    </main>
  )
}
