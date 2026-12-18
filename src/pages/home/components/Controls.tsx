import Arrow from './Arrow'
import s from '../home.module.css'

type ControlsProps = {
  shape: number
  count: number
  interactive: boolean
  paused: boolean
  onStep: (direction: number) => void
  onToggle: () => void
}

export default function Controls({
  shape,
  count,
  interactive,
  paused,
  onStep,
  onToggle,
}: ControlsProps) {
  return (
    <footer>
      <div className={s.controls}>
        <button aria-label="Forma anterior" onClick={() => onStep(-1)}>
          <Arrow />
        </button>
        <button aria-label="Forma siguiente" onClick={() => onStep(1)}>
          <Arrow />
        </button>
        <span aria-live="polite">
          {String(shape + 1).padStart(2, '0')}{' '}
          <em>/ {String(count).padStart(2, '0')}</em>
        </span>
      </div>
      {interactive && (
        <span className={s.hint}>
          <svg
            width="26"
            height="22"
            viewBox="0 0 26 22"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            aria-hidden="true"
          >
            <path d="M7 16C-3 13 1 6 13 6s16 7 6 10c-3 1-7 1-10 1m4-4-4 4 4 4" />
            <circle cx="13" cy="10" r="2" fill="currentColor" />
          </svg>
          Arrastra para girar
        </span>
      )}
      {interactive && (
        <button className={s.motion} onClick={() => onToggle()}>
          {paused ? 'Reproducir' : 'Pausar'}
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d={paused ? 'M3 1v14l11-7z' : 'M3 2h3v12H3zm7 0h3v12h-3z'} />
          </svg>
        </button>
      )}
    </footer>
  )
}
