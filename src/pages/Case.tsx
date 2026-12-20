import { useEffect, useRef, type RefObject } from 'react'
import gsap from 'gsap'
import { projects, type Project } from '../content'
import { Link, caseHref, useRouter } from '../router'
import { NextLink, SETTLE, useReduced } from '../shared'
import './Case.css'

/** Trackpad inertia keeps sending wheel events after a swipe fires; swallow them until the wheel goes quiet. */
let lockUntil = 0

/**
 * Sideways swipe anywhere on the case page: left (deltaX > 0, finger right-to-left) opens the next case,
 * right opens the previous one. Only mostly-sideways input counts (|dx| > 1.5×|dy|), so reading scroll never navigates.
 * Progress shows in --p (next) and --q (prev) on <main>; --sx is the raw swipe in px (the page follows it, see Case.css).
 * data-swiping is set while a finger or wheel is moving, so the page tracks 1:1 and only springs back on release.
 */
function useCaseSwipe(main: RefObject<HTMLElement | null>, nextTo: string, prevTo: string) {
  const { go } = useRouter()
  useEffect(() => {
    const el = main.current!
    const NEED = 400, TOUCH = 120
    let acc = 0, idle = 0
    const show = (v: number, px = v) => {
      el.style.setProperty('--p', String(Math.min(1, Math.max(0, v / NEED))))
      el.style.setProperty('--q', String(Math.min(1, Math.max(0, -v / NEED))))
      el.style.setProperty('--sx', String(Math.round(px)))
      el.toggleAttribute('data-swiping', v !== 0)
    }
    const fire = (to: string) => { lockUntil = performance.now() + 700; acc = 0; show(0); go(to) }
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) * 1.5) return
      const now = performance.now()
      if (now < lockUntil) { e.preventDefault(); lockUntil = now + 250; return }
      e.preventDefault() // also stops the browser's own back/forward swipe
      acc += e.deltaX * (e.deltaMode === 1 ? 16 : 1)
      show(acc)
      clearTimeout(idle)
      if (acc >= NEED) return fire(nextTo)
      if (acc <= -NEED) return fire(prevTo)
      idle = window.setTimeout(() => { acc = 0; show(0) }, 250) // let go mid-swipe: spring back
    }
    let x0 = 0, y0 = 0, live = false
    const onStart = (e: TouchEvent) => { live = e.touches.length === 1; x0 = e.touches[0].clientX; y0 = e.touches[0].clientY }
    const delta = (t: Touch) => [x0 - t.clientX, Math.abs(t.clientY - y0)]
    const onMove = (e: TouchEvent) => {
      if (e.touches.length > 1) { live = false; show(0); return }
      const [dx, dy] = delta(e.touches[0])
      const on = live && Math.abs(dx) > dy * 1.5
      show(on ? dx * (NEED / TOUCH) : 0, on ? dx : 0)
    }
    const onEnd = (e: TouchEvent) => {
      const [dx, dy] = delta(e.changedTouches[0])
      if (live && Math.abs(dx) >= TOUCH && Math.abs(dx) > dy * 1.5) fire(dx > 0 ? nextTo : prevTo)
      else show(0)
      live = false
    }
    const onCancel = () => { live = false; show(0) } // the browser took the gesture: never change page
    el.addEventListener('wheel', onWheel, { passive: false })
    el.addEventListener('touchstart', onStart, { passive: true })
    el.addEventListener('touchmove', onMove, { passive: true })
    el.addEventListener('touchend', onEnd, { passive: true })
    el.addEventListener('touchcancel', onCancel, { passive: true })
    return () => {
      el.removeEventListener('wheel', onWheel)
      el.removeEventListener('touchstart', onStart)
      el.removeEventListener('touchmove', onMove)
      el.removeEventListener('touchend', onEnd)
      el.removeEventListener('touchcancel', onCancel)
      clearTimeout(idle)
      show(0)
    }
  }, [main, nextTo, prevTo, go])
}

export default function Case({ project: p, index }: { project: Project; index: number }) {
  const reduced = useReduced()
  const main = useRef<HTMLElement>(null)
  const next = projects[(index + 1) % projects.length]
  const prev = projects[(index - 1 + projects.length) % projects.length]
  useCaseSwipe(main, caseHref(next), caseHref(prev))

  useEffect(() => {
    if (reduced) return
    // A context so a remount reverts the intro to its true end state. Opacity only on the h1, so it stays focusable.
    const ctx = gsap.context(() => {
      gsap.from('.case__head > *, .case__shot, .case__nums > li', { opacity: 0, y: 24, duration: 0.8, ease: SETTLE, stagger: 0.07 })
    }, main)
    return () => ctx.revert()
  }, [reduced])

  return (
    <main id="main" tabIndex={-1} ref={main} className="page page--paper case">
      {/* Swipe progress, pinned to the screen edge it points at so it shows without scrolling. */}
      <span className="case__edge case__edge--prev" aria-hidden="true"><span className="case__ring">←</span><span className="case__edge-title">{prev.title}</span></span>
      <span className="case__edge case__edge--next" aria-hidden="true"><span className="case__ring">→</span><span className="case__edge-title">{next.title}</span></span>
      <section className="case__hero">
        <header className="case__head">
          <p className="case__n">{String(index + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}<span>{p.context && `${p.context} · `}{p.built}</span></p>
          <h1 className="case__title" tabIndex={-1}>{p.title}</h1>
          <p className="case__kind">{p.kind}</p>
          <div className="case__copy">
            <p>{p.description}</p>
            <p className="case__links">
              {p.links.map((l, i) => (
                <a key={l.href} className={i ? 'btn' : 'btn btn--blue'} href={l.href} target="_blank" rel="noreferrer">{l.label} <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span></a>
              ))}
            </p>
          </div>
        </header>

        <div className="case__shot">
          <img {...p.image} sizes="(max-width: 860px) 92vw, 70rem" width={1440} height={900} />
        </div>

        <h2 className="sr-only">Results</h2>
        <ul className="case__nums">
          {p.metrics.map(m => <li key={m.label} className={m.baseline && 'is-base'}><b>{m.value}</b> <span>{m.label}</span></li>)}
        </ul>

        <div className="case__notes">
          <div><h2>The hard call</h2><p>{p.decision}</p></div>
          <div><h2>Where it falls short</h2><p>{p.limits}</p></div>
        </div>

        <div className="case__stack">
          <h2>Built with</h2>
          <p>{p.stack.join(', ')}</p>
        </div>
      </section>

      <nav className="case__next" aria-label="More cases">
        <Link className="case__prev" to={caseHref(prev)}>← {prev.title}</Link>
        <NextLink className="case__go" title={next.title} to={caseHref(next)} />
        <Link className="case__all" to="/#work">All work →</Link>
      </nav>
    </main>
  )
}
