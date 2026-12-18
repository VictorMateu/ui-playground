import { useRef, useState } from 'react'
import Header from './components/Header'
import PageIndex from './components/PageIndex'
import Controls from './components/Controls'
import Sculpture from './components/Sculpture'
import form0 from './assets/form0.png'
import form1 from './assets/form1.png'
import form2 from './assets/form2.png'
import s from './home.module.css'

const forms = [form0, form1, form2]

export default function Home() {
  const [interactive, setInteractive] = useState(true)
  const index = useRef<HTMLDialogElement>(null)
  const [shape, setShape] = useState(0)
  const [paused, setPaused] = useState(
    () => matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  return (
    <main className={s.home}>
      <Header openIndex={() => index.current?.showModal()} />
      <section className={s.stage}>
        <i />
        <i />
        <i />
        <i />
        {interactive ? (
          <Sculpture
            shape={shape}
            paused={paused}
            onUnavailable={setInteractive}
          />
        ) : (
          <img className={s.art} src={forms[shape]} alt="Escultura azul" />
        )}
        <h1>Playground</h1>
      </section>

      <Controls
        shape={shape}
        count={forms.length}
        paused={paused}
        interactive={interactive}
        onStep={(step) =>
          setShape((current) => (current + step + forms.length) % forms.length)
        }
        onToggle={() => setPaused((current) => !current)}
      />
      <PageIndex dialogRef={index} />
    </main>
  )
}
