import { Link, useLocation } from 'react-router'
import { routes } from '../../../routes'
import s from '../forma.module.css'

export default function PageLinks() {
  const { pathname } = useLocation()
  const others = routes.filter(
    (route) => route.path !== pathname.replace(/\/$/, '').toLowerCase(),
  )
  if (!others.length) return null
  return (
    <>
      <button
        className={s.switcher}
        popoverTarget="forma-pages"
        aria-label="Other pages"
        title="Other pages"
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 16 16"
          aria-hidden="true"
          fill="currentColor"
        >
          <path d="M0 0h6v6H0zm10 0h6v6h-6zM0 10h6v6H0zm10 0h6v6h-6z" />
        </svg>
      </button>
      <nav
        popover="auto"
        id="forma-pages"
        className={s.options}
        aria-label="Playground pages"
      >
        {others.map((route) => (
          <Link key={route.path} to={route.path}>
            {route.title}
          </Link>
        ))}
      </nav>
    </>
  )
}
