import { useEffect, useRef, useState, type RefObject } from 'react'
import type { ViewerActions } from './Viewer'
import s from '../forma.module.css'

export default function ExportMenu({
  viewerRef,
}: {
  viewerRef: RefObject<ViewerActions | null>
}) {
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const worker = useRef<Worker | null>(null)
  const panel = useRef<HTMLDivElement>(null)
  useEffect(() => () => worker.current?.terminate(), [])
  function saveModel() {
    if (!viewerRef.current || busy) return
    setFailed(false)
    setBusy(true)
    const finish = (error: boolean) => {
      worker.current?.terminate()
      worker.current = null
      setBusy(false)
      setFailed(error)
    }
    try {
      const data = viewerRef.current.snapshot()
      const encoder = new Worker(new URL('../stl.worker.ts', import.meta.url), {
        type: 'module',
      })
      worker.current = encoder
      encoder.onerror = () => finish(true)
      encoder.onmessage = ({ data }: MessageEvent<ArrayBuffer>) => {
        const link = document.createElement('a')
        const url = URL.createObjectURL(new Blob([data], { type: 'model/stl' }))
        link.href = url
        link.download = 'forma.stl'
        link.click()
        window.setTimeout(() => URL.revokeObjectURL(url), 30000)
        panel.current?.hidePopover()
        finish(false)
      }
      encoder.postMessage(data, [data.vertices.buffer])
    } catch {
      finish(true)
    }
  }
  return (
    <>
      <button className={s.export} popoverTarget="forma-export">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <path d="M12 2v13m-5-5 5 5 5-5M4 16v5h16v-5" />
        </svg>
        Export
      </button>
      <div popover="auto" id="forma-export" className={s.options} ref={panel}>
        <button
          onClick={() => {
            viewerRef.current?.save()
            panel.current?.hidePopover()
          }}
        >
          PNG image<small>Transparent background</small>
        </button>
        <button disabled={busy} onClick={saveModel}>
          {busy ? 'Preparing…' : 'STL model'}
          <small>3D print · 100 mm longest side</small>
        </button>
        {failed && <p role="alert">Export failed. Try adjusting the shape.</p>}
      </div>
    </>
  )
}
