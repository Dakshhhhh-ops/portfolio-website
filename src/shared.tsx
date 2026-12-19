import { Fragment, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { site } from './content'
import { useRouter } from './router'

export const SETTLE = 'expo.out'

const reducedQuery = '(prefers-reduced-motion: reduce)'
const onReduced = (cb: () => void) => {
  const m = matchMedia(reducedQuery)
  m.addEventListener('change', cb)
  return () => m.removeEventListener('change', cb)
}
/** The server assumes motion is on; hydration matches that, then switches to the real setting. */
export const useReduced = () => useSyncExternalStore(onReduced, () => matchMedia(reducedQuery).matches, () => false)

/** Live clock in the site's time zone. Starts as --:-- so server and client markup match. */
export function useClock() {
  const [t, set] = useState('--:--')
  useEffect(() => {
    const fmt = () => new Intl.DateTimeFormat('en-GB', { timeZone: site.timeZone, hour: '2-digit', minute: '2-digit' }).format(new Date())
    set(fmt())
    const id = setInterval(() => set(fmt()), 15000)
    return () => clearInterval(id)
  }, [])
  return t
}

/** `*wrapped*` words are set in the italic serif. */
export function rich(text: string): ReactNode[] {
  return text.split('*').map((part, i) => (i % 2 ? <em key={i}>{part}</em> : <Fragment key={i}>{part}</Fragment>))
}

/** A baseline (e.g. "same LLM, unverified") is the number a result is measured against, not a result. */
export const isBaseline = (label: string) => /unverified|baseline/i.test(label)

/** "2 measured · 1 baseline · 3 built", zero counts left out, so a page never boasts "0 measured". */
export function proofCount(m: { label: string; built?: boolean }[]) {
  const base = m.filter(x => isBaseline(x.label)).length
  const built = m.filter(x => x.built).length
  return ([[m.length - base - built, 'measured'], [base, 'baseline'], [built, 'built']] as const)
    .filter(([n]) => n > 0).map(([n, w]) => `${n} ${w}`).join(' · ')
}

/**
 * "Next case" link: click or Enter. The sideways swipe lives on the case page (see Case),
 * which sets --p here through inheritance so the rule fills while you swipe.
 */
export function NextLink({ title, to, className = '' }: { title: string; to: string; className?: string }) {
  const { go } = useRouter()
  const el = useRef<HTMLAnchorElement>(null)
  const reduced = useReduced()
  const fire = () => { go(to) }

  useEffect(() => {
    const a = el.current!
    // Subtle 3D tilt toward the pointer.
    const tilt = (e: PointerEvent) => {
      if (reduced || e.pointerType !== 'mouse') return
      const r = a.getBoundingClientRect()
      a.style.setProperty('--ry', `${(((e.clientX - r.left) / r.width - 0.5) * 8).toFixed(2)}deg`)
      a.style.setProperty('--rx', `${(((e.clientY - r.top) / r.height - 0.5) * -10).toFixed(2)}deg`)
    }
    const untilt = () => { a.style.removeProperty('--rx'); a.style.removeProperty('--ry') }
    a.addEventListener('pointermove', tilt)
    a.addEventListener('pointerleave', untilt)
    return () => {
      a.removeEventListener('pointermove', tilt)
      a.removeEventListener('pointerleave', untilt)
    }
  }, [reduced])

  return (
    <a
      ref={el}
      className={`next-link ${className}`}
      href={to}
      onClick={e => { e.preventDefault(); fire() }}
    >
      {/* Accessible name from the visible words: "Next case: <title>". */}
      <span className="next-link__eyebrow">Next case<span className="next-link__colon">:</span> <span aria-hidden="true"><span className="next-link__hint">· click or swipe ←</span><span className="next-link__hint next-link__hint--touch">· tap or swipe ←</span></span></span>
      <span className="next-link__title">{title} <span className="next-link__arrow" aria-hidden="true">→</span></span>
      <span className="next-link__bar" aria-hidden="true" />
    </a>
  )
}
