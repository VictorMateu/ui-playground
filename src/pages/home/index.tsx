import { useRef, useState } from 'react'
import Header from './components/Header'
import PageIndex from './components/PageIndex'
import Landscape from './components/Landscape'
import Sound from './components/Sound'
import Arrow from './components/Arrow'
import { scenes } from './landscape'
import s from './home.module.css'

export default function Home() {
  const index = useRef<HTMLDialogElement>(null)
  const [scene, setScene] = useState(0)
  const move = (step: number) =>
    setScene((current) => (current + step + scenes.length) % scenes.length)
  return (
    <main className={s.home}>
      <Landscape scene={scene} />
      <Header openIndex={() => index.current?.showModal()} />
      <section className={s.title}>
        <p>A collection of interfaces</p>
        <h1>Playground</h1>
      </section>
      <footer className={s.footer}>
        <div className={s.controls}>
          <button aria-label="Previous landscape" onClick={() => move(-1)}>
            <Arrow />
          </button>
          <button aria-label="Next landscape" onClick={() => move(1)}>
            <Arrow />
          </button>
          <span aria-live="polite">
            <small>0{scene + 1}</small>{' '}
            <em key={scene}>{scenes[scene].name}</em>
          </span>
        </div>
        <Sound />
      </footer>
      <PageIndex dialogRef={index} />
    </main>
  )
}
