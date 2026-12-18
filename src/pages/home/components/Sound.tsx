import { useEffect, useState } from 'react'
import s from '../home.module.css'

function createAmbience() {
  const ctx = new AudioContext()
  const master = ctx.createGain()
  master.gain.value = 0
  master.gain.linearRampToValueAtTime(1, ctx.currentTime + 1.8)
  master.connect(ctx.destination)

  for (const frequency of [110, 164.81, 220, 277.18, 329.63, 493.88]) {
    const wave = ctx.createOscillator()
    const gain = ctx.createGain()
    const swell = ctx.createOscillator()
    const depth = ctx.createGain()
    wave.frequency.value = frequency
    gain.gain.value = 0.018
    swell.frequency.value = 0.03 + frequency / 5300
    depth.gain.value = 0.017
    swell.connect(depth).connect(gain.gain)
    wave.connect(gain).connect(master)
    swell.start()
    wave.start()
  }
  return ctx
}

export default function Sound() {
  const [enabled, setEnabled] = useState(true)

  useEffect(() => {
    if (!enabled || !window.AudioContext) return
    const ctx = createAmbience()

    // A browser may suspend the context until the first user gesture.
    function unlock() {
      if (ctx.state === 'suspended') void ctx.resume().catch(() => {})
    }
    function detach() {
      window.removeEventListener('click', unlock)
      window.removeEventListener('keydown', unlock)
    }
    if (ctx.state === 'suspended') {
      window.addEventListener('click', unlock)
      window.addEventListener('keydown', unlock)
      ctx.onstatechange = () => {
        if (ctx.state === 'running') detach()
      }
    }
    return () => {
      detach()
      ctx.onstatechange = null
      void ctx.close()
    }
  }, [enabled])

  if (!window.AudioContext) return null
  return (
    <button
      aria-pressed={enabled}
      className={s.sound}
      onClick={() => setEnabled((value) => !value)}
    >
      <span aria-hidden="true">
        {[5, 12, 19, 10, 15, 7, 4].map((h, i) => (
          <i key={i} style={{ height: h, animationDelay: -i * 0.24 + 's' }} />
        ))}
      </span>
      Sound {enabled ? 'on' : 'off'}
    </button>
  )
}
