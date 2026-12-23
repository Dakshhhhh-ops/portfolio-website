import { useEffect, useRef } from 'react'
import type { BoxState, createBox } from './boxScene'
import { useReduced } from './shared'

export type { BoxState }

/** The 3D certificate box. Its scene (and three.js) is fetched on first approach. If that fails, or there is no WebGL,
    the box is marked off (Home.css folds its space away where it can) and `onFail` lets the page re-measure. */
export function CoolBox({ state, onFail }: { state: BoxState; onFail?: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const reduced = useReduced()
  const failed = useRef(onFail)
  failed.current = onFail
  useEffect(() => {
    const cv = ref.current!
    let raf = 0, dead = false, seen = false, booted = false
    /** Building the scene holds the page for a few tenths of a second, so it waits for a pause in the scrolling (or goes at once if the box is nearly on screen). */
    const pause = () => new Promise<void>(done => {
      let t = 0
      const go = () => { removeEventListener('scroll', wait); clearTimeout(t); done() }
      const wait = () => { clearTimeout(t); if (seen) go(); else t = window.setTimeout(go, 160) }
      addEventListener('scroll', wait, { passive: true })
      wait()
    })
    let box: Awaited<ReturnType<typeof createBox>> | null = null
    const loop = (ms: number) => { if (dead || !seen || !box) return; box.frame(ms); raf = requestAnimationFrame(loop) }
    const play = () => { cancelAnimationFrame(raf); if (seen && box) raf = requestAnimationFrame(loop) }
    const near = new IntersectionObserver(es => { seen = es.at(-1)!.isIntersecting; play() }, { rootMargin: '60%' })
    near.observe(cv)
    const io = new IntersectionObserver(es => {
      if (es.at(-1)!.isIntersecting && !booted) {
        booted = true
        // left the page while it was on its way: build nothing
        import('./boxScene').then(m => pause().then(() => (dead ? null : m.createBox(cv, state, reduced)))).then(b => {
          if (!b) return
          if (dead) return b.dispose()
          box = b
          b.frame(performance.now()) // the first picture is drawn before it fades in
          cv.parentElement!.dataset.box = 'on'
          play()
        }).catch(e => {
          console.error('cool box', e)
          if (dead) return
          cv.parentElement!.dataset.box = 'off'
          failed.current?.()
        })
      }
    }, { rootMargin: '250%' }) // fetched two and a half screens ahead
    io.observe(cv)
    // a lost GPU context blanks the canvas: say so while it is gone (Home.css shows a still in the pinned scene)
    const lost = () => { cv.parentElement!.dataset.box = 'lost' }, back = () => { cv.parentElement!.dataset.box = 'on' }
    cv.addEventListener('webglcontextlost', lost)
    cv.addEventListener('webglcontextrestored', back)
    return () => { dead = true; cancelAnimationFrame(raf); io.disconnect(); near.disconnect(); cv.removeEventListener('webglcontextlost', lost); cv.removeEventListener('webglcontextrestored', back); box?.dispose() }
  }, [state, reduced])
  return <canvas ref={ref} className="box__gl" aria-hidden="true" />
}
