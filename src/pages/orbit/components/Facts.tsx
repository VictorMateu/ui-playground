import Comparison from './Comparison'
import { useState } from 'react'
import { planets } from '../planets'
import s from './Facts.module.css'

export default function Facts({ index }: { index: number }) {
  const [reference, setReference] = useState(index === 2 ? 3 : 2)
  const p = planets[index]
  const other = planets[reference === index ? (index === 2 ? 3 : 2) : reference]
  const items = [
    {
      label: 'Equatorial diameter',
      key: 'diameter',
      unit: 'km',
      icon: 'M3 12h18M7 8l-4 4 4 4m10-8 4 4-4 4',
    },
    {
      label: 'Mean solar distance',
      key: 'distance',
      unit: 'million km',
      icon: 'M3 18 21 6M3 12v6h6M15 6h6v6',
    },
    {
      label: 'Orbital period',
      key: 'year',
      unit: 'Earth days',
      icon: 'M19 6a9 9 0 1 0 1.7 9M19 1v6h-6',
    },
  ] as const
  return (
    <section className={s.panel} aria-label="Planet facts">
      <div className={s.compare}>
        Compare with
        <Comparison
          index={index}
          value={planets.indexOf(other)}
          onChange={setReference}
        />
      </div>
      {items.map(({ label, key, unit, icon }) => {
        const ratio = p[key] / other[key]
        const top = Math.max(p[key], other[key])
        return (
          <div key={key} className={s.measure}>
            <div>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <path d={icon} />
              </svg>
              {label}
              <strong>
                {ratio.toLocaleString('en-US', { maximumSignificantDigits: 3 })}
                ×
              </strong>
            </div>
            <div>
              <b>{p[key].toLocaleString('en-US')}</b> {unit}
            </div>
            <div
              className={s.bars}
              aria-label={other.name + ' ' + other[key] + ' ' + unit}
              title={
                other.name +
                ' · ' +
                other[key].toLocaleString('en-US') +
                ' ' +
                unit
              }
            >
              <i style={{ width: (p[key] / top) * 100 + '%' }} />
              <i style={{ width: (other[key] / top) * 100 + '%' }} />
            </div>
          </div>
        )
      })}
    </section>
  )
}
