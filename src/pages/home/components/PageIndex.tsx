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
      aria-label="Page index"
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close()
      }}
    >
      <div className={s.panel}>
        <header>
          <h2>
            Index <sup>({routes.length})</sup>
          </h2>
          <button
            aria-label="Close index"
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
        {!routes.length && <p>The first page will appear here.</p>}
      </div>
    </dialog>
  )
}
