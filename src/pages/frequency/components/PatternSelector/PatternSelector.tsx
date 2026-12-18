import s from './PatternSelector.module.css'
import type { Pattern } from '../../model/types'
type Props = {
  patterns: Pattern[]
  bank: number
  setBank: (index: number) => void
}
export default function PatternSelector({ patterns, bank, setBank }: Props) {
  return (
    <div className={s.banks}>
      Pattern{' '}
      {patterns.map((p, i) => (
        <button
          key={i}
          title={p.name}
          aria-pressed={bank === i}
          onClick={() => setBank(i)}
        >
          {'ABCD'[i]}
        </button>
      ))}
    </div>
  )
}
