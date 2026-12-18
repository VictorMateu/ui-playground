import s from './frequency.module.css'
import Header from './components/Header/Header'
import Navigation from './components/Navigation/Navigation'
import PatternSelector from './components/PatternSelector/PatternSelector'
import Transport from './components/Transport/Transport'
import Dial from './components/Dial/Dial'
import Pads from './components/Pads/Pads'
import Display from './components/Display/Display'
import { useSession } from './hooks/useSession'
import { useSequencer } from './hooks/useSequencer'

export default function Frequency() {
  const session = useSession()
  const {
    song,
    bank,
    patterns,
    setBank,
    setTempo,
    setFilter,
    setReverb,
    setVolume,
  } = session
  const { step, playing, toggle, stop, preview, audio, error } =
    useSequencer(song)
  function flip(row: number, col: number) {
    if (session.flip(row, col)) preview(row, col)
  }
  return (
    <main className={s.page}>
      <Navigation song={song} />
      <article className={s.unit}>
        <i />
        <i />
        <i />
        <i />

        <Header />
        <div className={s.console}>
          <Display
            audio={audio}
            playing={playing}
            name={song.name}
            bpm={song.bpm}
            step={step}
            pattern={bank}
          />
          <div className={s.dials}>
            <Dial
              label="Tempo"
              value={song.bpm}
              min={60}
              max={180}
              change={setTempo}
            />
            <Dial label="Filter" value={song.filter} change={setFilter} />
            <Dial label="Reverb" value={song.reverb} change={setReverb} />
            <Dial label="Volume" value={song.volume} change={setVolume} />
          </div>
        </div>
        <Pads
          rows={song.rows}
          step={step}
          muted={song.muted}
          flip={flip}
          mute={session.mute}
        />

        <footer>
          <Transport
            playing={playing}
            toggle={toggle}
            stop={stop}
            randomize={session.randomize}
            clear={session.clear}
            undo={session.undo}
          />
          <PatternSelector bank={bank} patterns={patterns} setBank={setBank} />
        </footer>
        {error && (
          <p role="alert">
            Audio unavailable. Check your browser audio settings.
          </p>
        )}
      </article>
      <aside>
        <span>16-step sequencer</span>
        <span>
          Turn knobs to adjust <b>·</b> Tap tracks to mute
        </span>
      </aside>
    </main>
  )
}
