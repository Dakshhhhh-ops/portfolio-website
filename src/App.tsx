import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react'
import { flushSync } from 'react-dom'
import gsap from 'gsap'
import { projects, wins } from './content'
import { scrollToId, scroller } from './scroll'
import { Link, RouterContext, match, headFor, titleFor, useRouter, type Route } from './router'
import { useReduced } from './shared'
import Home from './pages/Home'
import Case from './pages/Case'

const SECTIONS = [['work', 'Work'], ['wins', 'Wins'], ['about', 'About'], ['contact', 'Contact']] as const

function Header() {
  const { path } = useRouter()
  const r = match(path).name
  // On the home page a section link glides there; from a case page it changes page and lands on it.
  const glide = (id: string) => (e: MouseEvent) => {
    if (r !== 'home' || e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    // keep the section in the address, so it can be shared and Back returns to where you were
    const to = id === 'top' ? '/' : `/#${id}`
    if (to !== location.pathname + location.hash) { history.replaceState({ ...history.state, y: scrollY }, ''); history.pushState(null, '', to) }
    scrollToId(id)
  }
  return (
    <header className={`header ${r === 'case' ? 'header--solid header--paper' : 'header--over'}`}>
      <Link className="header__mark" to="/" onClick={glide('top')}>daksh<em> wadhwa</em></Link>
      <nav aria-label="Sections">
        {SECTIONS.map(([id, label]) => <Link key={id} to={`/#${id}`} onClick={glide(id)}>{label}</Link>)}
      </nav>
    </header>
  )
}

/** Under the page name in the wipe: one fact about the destination, from content.ts. */
function destFact(r: Route): string {
  switch (r.name) {
    case 'home': return `${projects.length} case studies · ${wins} hackathon wins`
    case 'case': return r.project.context ?? r.project.built
    default: return ''
  }
}

/* Shatter wipe: a jittered 4x3 grid cut into large triangles of the same paper as the home photo's tear: ink with a faint
   halftone, and every inner edge a torn line (small deterministic wobble, shared by both shards) with a thin warm-white rim.
   Deterministic, so server and client agree. */
const rand = (i: number) => { const x = Math.sin(i * 91.7 + 13.1) * 43758.5453; return x - Math.floor(x) }
/** Points along a→b, wobbled across the line by up to ~0.2% of the screen; the same for b→a, so neighbours still fit. */
const torn = (a: number[], b: number[]) => {
  const flip = a[0] > b[0] || (a[0] === b[0] && a[1] > b[1])
  const [p, q] = flip ? [b, a] : [a, b]
  // edges along the screen border stay straight
  if ((p[0] === q[0] && (p[0] === 0 || p[0] === 100)) || (p[1] === q[1] && (p[1] === 0 || p[1] === 100))) return []
  const dx = q[0] - p[0], dy = q[1] - p[1], len = Math.hypot(dx, dy), seed = Math.round(p[0] * 7 + p[1] * 13 + q[0] * 17 + q[1] * 23)
  const out = Array.from({ length: 7 }, (_, n) => {
    const t = (n + 1) / 8, w = (rand(seed + n) - 0.5) * 0.45
    return [p[0] + dx * t - (dy / len) * w, p[1] + dy * t + (dx / len) * w]
  })
  return flip ? out.reverse() : out
}
const SHARDS = (() => {
  const C = 4, R = 3
  const pt = (i: number, j: number) => {
    const edge = i === 0 || j === 0 || i === C || j === R
    return [i * 100 / C + (edge ? 0 : (rand(i * 31 + j) - 0.5) * 12), j * 100 / R + (edge ? 0 : (rand(i * 17 + j * 7 + 3) - 0.5) * 14)]
  }
  const out: { points: string; cx: number; cy: number }[] = []
  for (let j = 0; j < R; j++)
    for (let i = 0; i < C; i++) {
      const a = pt(i, j), b = pt(i + 1, j), c = pt(i + 1, j + 1), d = pt(i, j + 1)
      const tris = (i + j) % 2 ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]]
      for (const t of tris) {
        const cx = (t[0][0] + t[1][0] + t[2][0]) / 3, cy = (t[0][1] + t[1][1] + t[2][1]) / 3
        const ring = t.flatMap((v, n) => [v, ...torn(v, t[(n + 1) % 3])])
        // grow each shard 2% around its centre so no hairline gaps show when assembled
        out.push({ points: ring.map(([x, y]) => `${(cx + (x - cx) * 1.02).toFixed(2)},${(cy + (y - cy) * 1.02).toFixed(2)}`).join(' '), cx, cy })
      }
    }
  return out
})()

export default function App({ url = '/' }: { url?: string }) {
  const [path, setPath] = useState(() => (typeof window === 'undefined' ? url : location.pathname))
  const [label, setLabel] = useState({ name: '', fact: '' })
  const reduced = useReduced()
  const wipe = useRef<HTMLDivElement>(null)
  const busy = useRef(false)
  const firstPaint = useRef(true)
  const queued = useRef<string | null>(null)
  const shown = useRef(path)
  shown.current = path
  const goRef = useRef<(to: string, push?: boolean) => void>(() => {})
  const restoreY = useRef(typeof window === 'undefined' ? 0 : history.state?.y ?? 0) // Reload, Back/Forward: where that page was scrolled (kept in its history.state)

  // Page change: a colour block wipes up with the destination's name, the page swaps under it, the block leaves.
  const go = useCallback(
    (to: string, push = true) => {
      // a click mid-transition is kept (latest wins) and runs when this one ends
      if (busy.current) { if (push) queued.current = to; return }
      // `to` may carry a #hash for the page to read (e.g. /#work)
      const p = to.split(/[?#]/)[0]
      if (push && to === location.pathname + location.search + location.hash) return
      const swap = () => {
        if (push) { history.replaceState({ ...history.state, y: scrollY }, ''); history.pushState(null, '', to) }
        restoreY.current = push ? 0 : (history.state?.y ?? 0)
        setPath(p)
        scrollTo(0, 0)
      }
      // reduced motion: no shards at all, a 150ms crossfade (view transition) where the browser has one
      if (reduced) {
        const vt = (document as Document & { startViewTransition?: (f: () => void) => unknown }).startViewTransition
        return vt ? void vt.call(document, () => flushSync(swap)) : swap()
      }
      if (!wipe.current) return swap()
      busy.current = true
      setLabel({ name: titleFor(p), fact: destFact(match(p)) })
      const w = wipe.current
      gsap
        .timeline({ onComplete: () => {
          busy.current = false
          // late layout (images, pinned sections) can clamp the first restore: try once more
          if (restoreY.current && Math.abs(scrollY - restoreY.current) > 2) scrollTo(0, restoreY.current)
          const next = queued.current
          queued.current = null
          if (next) goRef.current(next)
          // Back/Forward pressed mid-transition: the address has moved on, so follow it
          else if (location.pathname !== p) goRef.current(location.pathname, false)
        } })
        .set(w, { visibility: 'visible' })
        // large shards slide in and lock together (viewBox units: 1 = 1% of the screen). Whole wipe ~0.45s.
        .fromTo('.wipe__shard', {
          x: i => (SHARDS[i].cx - 50) * 0.5 + (rand(i + 7) - 0.5) * 8,
          y: i => (SHARDS[i].cy - 50) * 0.5 + (rand(i + 9) - 0.5) * 8,
          rotate: i => (rand(i + 11) - 0.5) * 24, opacity: 0, transformOrigin: '50% 50%',
        }, { x: 0, y: 0, rotate: 0, opacity: 1, duration: 0.18, ease: 'expo.out', stagger: { each: 0.002, from: 'random' } })
        .fromTo('.wipe__label', { yPercent: 110 }, { yPercent: 0, duration: 0.16, ease: 'expo.out' }, '-=0.12')
        .fromTo('.wipe__check, .wipe__dots', { opacity: 0 }, { opacity: 1, duration: 0.1 }, '<')
        .add(swap, '+=0.02')
        .to('.wipe__mask, .wipe__check, .wipe__dots', { opacity: 0, duration: 0.1 })
        // and part outward off the new page
        .to('.wipe__shard', {
          x: i => (SHARDS[i].cx - 50) * 0.7, y: i => (SHARDS[i].cy - 50) * 0.7 + 6,
          rotate: i => (rand(i + 13) - 0.5) * 20, opacity: 0,
          duration: 0.18, ease: 'power2.in', stagger: { each: 0.0015, from: 'center' },
        }, '<')
        .set(w, { visibility: 'hidden' })
        .set('.wipe__mask, .wipe__check', { opacity: 1 })
    },
    [reduced],
  )

  goRef.current = go

  // Every entry remembers its own scroll, so Back lands where you were.
  useEffect(() => {
    let t = 0
    const save = () => { clearTimeout(t); t = window.setTimeout(() => { if (!busy.current) history.replaceState({ ...history.state, y: scrollY }, '') }, 150) }
    addEventListener('scroll', save, { passive: true })
    return () => { removeEventListener('scroll', save); clearTimeout(t) }
  }, [])
  useLayoutEffect(() => { if (restoreY.current) scrollTo(0, restoreY.current) }, [path])

  useEffect(() => {
    const pop = () => {
      // same page, other #hash (skip link, section links): no page change, only a scroll
      if (location.pathname === shown.current && !busy.current) {
        const y = history.state?.y
        if (y != null) scroller.lenis ? scroller.lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y)
        return
      }
      go(location.pathname, false)
    }
    addEventListener('popstate', pop)
    return () => removeEventListener('popstate', pop)
  }, [go])

  // After a page change: title, and focus to the new page's heading so keyboard and screen-reader users land there.
  useEffect(() => {
    document.title = headFor(path).title
    if (firstPaint.current) { firstPaint.current = false; return }
    document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true })
  }, [path])

  const r = match(path)
  // not-found pages stay out of search (the prerendered 404 carries the same tag in its head)
  useEffect(() => {
    if (r.name !== 'notfound') return
    const m = document.querySelector('meta[name=robots]') ?? document.head.appendChild(Object.assign(document.createElement('meta'), { name: 'robots', content: 'noindex' }))
    return () => m.remove()
  }, [r.name])
  const [announce, setAnnounce] = useState('')
  const lastPath = useRef(path)
  useEffect(() => { if (path !== lastPath.current) setAnnounce(`${titleFor(path)} page`); lastPath.current = path }, [path])
  return (
    <RouterContext.Provider value={{ path, go }}>
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      {r.name === 'home' && <Home />}
      {r.name === 'case' && <Case key={r.project.title} project={r.project} index={r.index} />}
      {r.name === 'notfound' && (
        <main id="main" tabIndex={-1} className="page page--fixed page--ink notfound">
          <h1 tabIndex={-1}>404</h1>
          <p className="mono">Nothing lives at {path}.</p>
          <Link className="btn btn--blue" to="/">Back to the start</Link>
        </main>
      )}
      <p className="sr-only" aria-live="polite">{announce}</p>
      <div className="wipe" ref={wipe} aria-hidden="true">
        {!reduced && (
          <svg className="wipe__shards" viewBox="0 0 100 100" preserveAspectRatio="none">
            {SHARDS.map((s, i) => <polygon key={i} className="wipe__shard" points={s.points} />)}
          </svg>
        )}
        {/* the halftone on the shard faces: one static composited layer, shown while the shards are locked together */}
        {!reduced && <span className="wipe__dots" />}
        <span className="wipe__mask"><span className="wipe__label">{label.name}</span></span>
        <span className="wipe__check">{label.fact}</span>
      </div>
    </RouterContext.Provider>
  )
}
