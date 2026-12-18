import s from './Transport.module.css'
type Props = {
  playing: boolean
  toggle: () => void
  stop: () => void
  randomize: () => void
  clear: () => void
  undo?: () => void
}
export default function Transport({
  playing,
  toggle,
  stop,
  randomize,
  clear,
  undo,
}: Props) {
  return (
    <>
      <div className={s.transport}>
        <button className={s.play} onClick={toggle}>
          <svg width="17" height="17" viewBox="0 0 16 16" fill="currentColor">
            <path d={playing ? 'M2 1h4v14H2zm8 0h4v14h-4z' : 'M2 1v14l13-7z'} />
          </svg>
          {playing ? 'Pause' : 'Play'}
        </button>
        <button onClick={stop} aria-label="Stop" title="Stop">
          <i />
        </button>
      </div>
      <div className={s.tools}>
        <button onClick={randomize}>
          <svg
            width="18"
            height="18"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          >
            <rect x="2" y="2" width="16" height="16" rx="3" />
            <path
              strokeLinecap="round"
              strokeWidth="2.8"
              d="M6 6h0m8 0h0m-4 4h0m-4 4h0m8 0h0"
            />
          </svg>
          Random
        </button>
        {undo ? (
          <button onClick={undo}>Undo</button>
        ) : (
          <button onClick={clear}>Clear</button>
        )}
      </div>
    </>
  )
}
