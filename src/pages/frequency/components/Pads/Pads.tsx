import s from './Pads.module.css'
import { Fragment } from 'react'
import { voices } from '../../model/patterns'

const symbols = [
  'M2 12h4Q9 0 12 12t6 0h4',
  'M2 12h4l2-7 3 14 3-14 3 7h5',
  'M3 17L9 7m0 10 6-10m0 10 6-10',
  'M2 16h5V8h5v8h5V8h5',
  'M2 16l5-8 5 8 5-8 5 8',
]
type Props = {
  rows: string[]
  muted: boolean[]
  step: number
  mute: (i: number) => void
  flip: (i: number, j: number) => void
}
export default function Pads({ rows, muted, step, mute, flip }: Props) {
  return (
    <section className={s.matrix} aria-label="16-step sequencer">
      <strong>Tracks</strong>
      {Array.from({ length: 16 }, (_, i) => (
        <span key={i} data-current={step === i}>
          {String(i + 1).padStart(2, '0')}
        </span>
      ))}
      {rows.map((row, i) => (
        <Fragment key={voices[i]}>
          <button
            className={s.track}
            aria-pressed={muted[i]}
            title={'Mute ' + voices[i]}
            aria-label={'Mute ' + voices[i]}
            onClick={() => mute(i)}
          >
            <svg
              width="23"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              aria-hidden="true"
            >
              <path d={symbols[i]} />
            </svg>
            {voices[i]}
            <i />
          </button>
          {[...row].map((cell, j) => (
            <button
              key={j}
              className={s.pad}
              data-alt={j % 8 >= 4}
              data-muted={muted[i]}
              data-current={step === j}
              aria-label={voices[i] + ' step ' + (j + 1)}
              aria-pressed={cell === '1'}
              onClick={() => flip(i, j)}
            />
          ))}
        </Fragment>
      ))}
    </section>
  )
}
