import type { RefObject } from 'react'
import { Link } from 'react-router'
import { routes } from '../../../routes'
import Arrow from './Arrow'
import s from '../home.module.css'

export default function PageIndex({
  dialogRef,
}: {
  dialogRef: RefObject<HTMLDialogElement | null>
}) {
  return (
    <dialog
      ref={dialogRef}
      aria-label="Índice de interfaces"
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close()
      }}
    >
      <div className={s.panel}>
        <header>
          <h2>
            Índice <sup>({routes.length})</sup>
          </h2>
          <button
            aria-label="Cerrar índice"
            onClick={() => dialogRef.current?.close()}
          >
            ×
          </button>
        </header>
        <nav>
          {routes.map(({ path, title }) => (
            <Link key={path} to={path}>
              {title}
              <Arrow />
            </Link>
          ))}
        </nav>
        {!routes.length && <p>La primera interfaz aparecerá aquí.</p>}
      </div>
    </dialog>
  )
}
