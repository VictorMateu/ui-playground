import s from './Navigation.module.css'
import { useState } from 'react'
import { Link } from 'react-router'
import { routes } from '../../../../routes'
import { exportWav } from '../../audio/exportWav'
import type { Song } from '../../model/types'
export default function Navigation({ song }: { song: Song }) {
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  async function save() {
    setBusy(true)
    setFailed(false)
    try {
      await exportWav(song)
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }

  return (
    <nav className={s.nav}>
      <div>
        <Link to="/">
          <svg
            width="19"
            height="19"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="1.7"
            fill="none"
          >
            <path d="M21 12H3m7-7-7 7 7 7" />
          </svg>
          Playground
        </Link>
        <button
          className={s.switcher}
          popoverTarget="frequency-pages"
          aria-label="Other pages"
          title="Other pages"
        >
          <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor">
            <path d="M0 0h6v6H0zm10 0h6v6h-6zM0 10h6v6H0zm10 0h6v6h-6z" />
          </svg>
        </button>
        <div popover="auto" id="frequency-pages" className={s.links}>
          {routes
            .filter((r) => r.path !== '/frequency')
            .map((r) => (
              <Link key={r.path} to={r.path}>
                {r.title}
              </Link>
            ))}
        </div>
      </div>
      <button
        disabled={busy}
        onClick={save}
        title="Download four bars with a reverb tail"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth="1.7"
          fill="none"
        >
          <path d="M12 2v13m-5-5 5 5 5-5M4 16v5h16v-5" />
        </svg>
        {busy ? 'Rendering…' : 'Export WAV'}
      </button>
      {failed && <p role="alert">WAV export failed. Please try again.</p>}
    </nav>
  )
}
