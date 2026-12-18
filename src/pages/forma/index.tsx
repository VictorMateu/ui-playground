import PageLinks from './components/PageLinks'
import ExportMenu from './components/ExportMenu'
import { useCallback, useRef, useState } from 'react'
import { Link } from 'react-router'
import Inspector from './components/Inspector'
import Viewer, { type ViewerActions } from './components/Viewer'
import { forms, initial, type Model } from './model'
import s from './forma.module.css'

function Arrow() {
  return (
    <svg
      width="23"
      height="23"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden="true"
    >
      <path d="M3 12h17m-7-7 7 7-7 7" />
    </svg>
  )
}

export default function Forma() {
  const [model, setModel] = useState(initial)
  const [spinning, setSpinning] = useState(false)
  const [available, setAvailable] = useState(true)
  const unavailable = useCallback(() => setAvailable(false), [])
  const controls = useRef<ViewerActions>(null)
  function update(change: Partial<Model>) {
    setModel((current) => ({ ...current, ...change }))
  }
  function reset() {
    update({ ...initial, shape: model.shape })
    setSpinning(false)
    controls.current?.reset()
  }
  function step(delta: number) {
    update({ shape: (model.shape + delta + forms.length) % forms.length })
    controls.current?.reset()
  }
  return (
    <main className={s.page}>
      <header>
        <div className={s.logo}>
          <svg width="43" height="40" viewBox="0 0 44 40" aria-hidden="true">
            {[0, 1, 2, 3, 4].map((i) => (
              <ellipse
                key={i}
                cx={14 + i * 4}
                cy="20"
                rx="7.5"
                ry="19"
                transform={`rotate(30 ${14 + i * 4} 20)`}
                stroke="currentColor"
                strokeWidth="2"
                fill="none"
              />
            ))}
          </svg>
          Forma
        </div>
        <Link to="/" aria-label="Back to Playground">
          <Arrow /> Playground
        </Link>
        <PageLinks />
        {available && <ExportMenu viewerRef={controls} />}
      </header>
      {available ? (
        <>
          <div className={s.workspace}>
            <Inspector model={model} update={update} reset={reset} />
            <section className={s.stage}>
              <i />
              <i />
              <i />
              <i />
              <Viewer
                controlsRef={controls}
                model={model}
                spinning={spinning}
                onUnavailable={unavailable}
              />
            </section>
          </div>
          <footer>
            <div className={s.pager}>
              <button aria-label="Previous object" onClick={() => step(-1)}>
                <Arrow />
              </button>
              <button aria-label="Next object" onClick={() => step(1)}>
                <Arrow />
              </button>
              <span>
                {forms.map((name, i) => (
                  <button
                    key={name}
                    onClick={() => {
                      update({ shape: i })
                      controls.current?.reset()
                    }}
                    aria-label={name}
                    aria-pressed={model.shape === i}
                  />
                ))}
              </span>
            </div>
            <div className={s.hint}>
              <svg
                width="30"
                height="24"
                viewBox="0 0 30 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                aria-hidden="true"
              >
                <path d="M8 17C-2 14 0 6 15 6S33 16 19 18l-7 .5m4-4-4 4 4 4" />
                <circle cx="15" cy="11" r="2" fill="currentColor" />
              </svg>
              Drag to rotate
            </div>
            <button
              className={s.spin}
              role="switch"
              aria-checked={spinning}
              onClick={() => setSpinning(!spinning)}
            >
              Auto spin <i />
            </button>
          </footer>
        </>
      ) : (
        <p>
          This studio needs WebGL 2. Try a browser with hardware acceleration
          enabled.
        </p>
      )}
    </main>
  )
}
