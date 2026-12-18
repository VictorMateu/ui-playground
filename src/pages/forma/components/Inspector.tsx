import { finishes, forms, type Model } from '../model'
import s from '../forma.module.css'

type Props = {
  model: Model
  update: (change: Partial<Model>) => void
  reset: () => void
}

export default function Inspector({ model, update, reset }: Props) {
  return (
    <section className={s.inspector}>
      <div className={s.number}>
        <i /> Object 0{model.shape + 1} / 0{forms.length}
      </div>
      <h1 aria-live="polite" key={model.shape}>
        {forms[model.shape]}
      </h1>
      <div className={s.row}>
        Material <span>{finishes[model.finish].name}</span>
      </div>
      <div className={s.swatches}>
        {finishes.map((finish, i) => (
          <button
            key={finish.name}
            title={finish.name}
            aria-label={finish.name}
            aria-pressed={model.finish === i}
            onClick={() => update({ finish: i })}
          >
            <i style={{ backgroundColor: finish.color }} />
          </button>
        ))}
      </div>
      {(['relief', 'thickness'] as const).map((key) => (
        <label key={key}>
          <span className={s.row}>
            {key === 'relief' ? 'Rib depth' : 'Thickness'}
            <output>{model[key]}%</output>
          </span>
          <input
            type="range"
            min="0"
            max="100"
            value={model[key]}
            style={{ backgroundSize: model[key] + '% 100%' }}
            onChange={(e) => update({ [key]: Number(e.target.value) })}
          />
        </label>
      ))}
      <button className={s.reset} onClick={reset}>
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <path d="M4 4v6h6M4 10a8.4 8.4 0 1 1 1.3 7" />
        </svg>
        Reset
      </button>
    </section>
  )
}
