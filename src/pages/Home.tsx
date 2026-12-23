import { useEffect, useRef, useState, type CSSProperties, type FocusEvent } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { archive, certificates, highlights, projects, roles, site, toolkit } from '../content'
import { Link, caseHref } from '../router'
import { CoolBox, type BoxState } from '../CoolBox'
import { Swarm, type Place, type SwarmState } from '../Swarm'
import { scrollToId, scroller } from '../scroll'
import { rich, useClock, useReduced } from '../shared'
import './Home.css'

/* One page, one scroll. Each section is a tall track with a sticky stage inside; scrolling plays the stage.
   With reduced motion the same markup is a plain page: see data-motion in Home.css. */

const N = projects.length
const pad = (n: number) => String(n).padStart(2, '0')
const LINKEDIN = site.socials.find(s => s.label === 'LinkedIn')!.href
const bigRepos = archive.filter(a => a.image), otherRepos = archive.filter(a => !a.image)
/** Where a toolkit entry was used: the case study if there is one, else the repo. */
const seenAt = (title: string) => { const p = projects.find(x => x.title === title); return p ? { to: caseHref(p) } : { href: archive.find(x => x.title === title)!.href } }
/* shortcut: blank stand-ins so the box can be seen working under `npm run dev`; a build never includes them.
   Delete once the real certificates are in content.ts. ?certs=7 in the address changes how many there are.
   Two have long captions and one is upright, as real ones will. */
const sample = (n: number, upright: boolean) => {
  const [w, h] = upright ? [300, 424] : [424, 300]
  return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="#fbfaf6"/><rect x="12" y="12" width="${w - 24}" height="${h - 24}" fill="none" stroke="#2443f0" stroke-width="4"/><rect x="${w / 2 - 80}" y="52" width="160" height="12" fill="#0e0e0e"/><g fill="#0e0e0e" opacity=".22"><rect x="${w / 2 - 110}" y="104" width="220" height="7"/><rect x="${w / 2 - 90}" y="128" width="180" height="7"/><rect x="${w / 2 - 100}" y="152" width="200" height="7"/></g><circle cx="${w - 74}" cy="${h - 68}" r="20" fill="#2443f0"/><text x="40" y="${h - 50}" font-family="sans-serif" font-size="22" font-weight="700" fill="#0e0e0e">Sample ${n}</text></svg>`)}`
}
const certs = certificates.length || !import.meta.env.DEV ? certificates
  : Array.from({ length: Number(new URLSearchParams(location.search).get('certs')) || 10 }, (_, i) => ({
    title: i === 1 || i === 6 ? `Sample ${i + 1}, with a long title of the kind real certificates have` : `Certificate ${i + 1}`,
    issuer: i === 1 ? 'A sample issuer with a long name' : 'Sample', year: '2026', image: sample(i + 1, i === 3),
  }))
/** Where the certificates get a pinned screen of their own: wide and tall enough for the box with cards either side.
    Everywhere else the box opens as it passes and the cards flow under it. Home.css uses the same query. */
const PINNED = '(min-aspect-ratio: 1001/1000) and (min-width: 60rem) and (min-height: 36rem)'
/** Work scene, in units of --unit (Home.css): the stage locks at LOCK, then one project per unit, then a short hold. */
const LOCK = 100 / 90, HOLD = 0.6
/** How far down the box's canvas the open mouth of the case sits, once the camera has stepped back. */
const MOUTH = 0.64

/** `*accent*` text split into words, so each can light up on its own. */
const Words = ({ text }: { text: string }) =>
  text.split('*').flatMap((part, i) =>
    part.split(/\s+/).filter(Boolean).map((w, j) => <span key={`${i}-${j}`} className={i % 2 ? 'w w--em' : 'w'}>{w} </span>))

const introPlace: Place = a => a > 1
  ? { face: [0.12, -0.3], faceH: 1.32, back: [a * 0.6, -0.02], backH: 1.45 }
  : { face: [0, 0.12], faceH: Math.min(0.88, a * 1.95), back: [0, 0.45], backH: Math.min(0.85, a * 1.9) }
const endPlace: Place = a => a > 1
  ? { face: [a * 0.56, -0.02], faceH: 1.55, back: [0, 0], backH: 1 }
  : { face: [0, 0.45], faceH: Math.min(0.85, a * 1.9), back: [0, 0], backH: 1 }

export default function Home() {
  const reduced = useReduced()
  const root = useRef<HTMLElement>(null)
  const clock = useClock()
  const [copied, setCopied] = useState(false)
  const [intro] = useState<SwarmState>(() => ({ burst: 0, back: 0, out: 0 }))
  const [end] = useState<SwarmState>(() => ({ burst: 1, back: 0, out: 0 }))
  const [box] = useState<BoxState>(() => ({ turn: 0.5, open: 0, out: 0 }))

  useEffect(() => {
    const land = () => { if (location.hash && history.state?.y == null) scrollToId(location.hash.slice(1), true) }
    // `reduced` is false for one render while hydrating; ask the browser too, so no scroll story starts and is torn down
    if (reduced || matchMedia('(prefers-reduced-motion: reduce)').matches) { Object.assign(intro, { burst: 0, back: 0, out: 0 }); end.burst = 0; Object.assign(box, { turn: 0.5, open: 1, out: 0 }); land(); return }
    end.burst = 1

    gsap.registerPlugin(ScrollTrigger)
    ScrollTrigger.config({ ignoreMobileResize: true })
    const lenis = new Lenis({ lerp: 0.09 })
    scroller.lenis = lenis
    lenis.on('scroll', ScrollTrigger.update)
    const raf = (t: number) => lenis.raf(t * 1000)
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)

    const q = gsap.utils.selector(root)
    /** A timeline played by scrolling through `el`. */
    const scene = (el: string, start: string, stop: string) =>
      gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: q(el)[0], start, end: stop, scrub: true, invalidateOnRefresh: true } })

    // The header takes the colours of whatever is under it, and steps away while you scroll down.
    const head = document.querySelector<HTMLElement>('.header')!
    const sections = [...root.current!.children] as HTMLElement[]
    const tone = () => {
      const under = sections.findLast(s => s.getBoundingClientRect().top <= 36) ?? sections[0]
      const cs = getComputedStyle(under)
      head.style.color = cs.color
      head.style.backgroundColor = under.id === 'top' ? '' : cs.backgroundColor
      head.classList.toggle('is-away', lenis.direction > 0 && scrollY > innerHeight * 0.5)
    }
    lenis.on('scroll', tone)

    const ctx = gsap.context(() => {
      // Staggered fromTo tweens leave what hasn't started in its CSS state, so park everything off first.
      gsap.set(q('.say .w, .proj + .proj .proj__info, .proj + .proj .shot, .contact h2 .w, .contact__body > *'), { opacity: 0 })

      // Load: the name rises, the rest settles in.
      gsap.from(q('.hero__line > span'), { yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: 0.12 })
      gsap.from(q('.hero__side > *'), { opacity: 0, y: 16, duration: 0.8, ease: 'expo.out', stagger: 0.08, delay: 0.5 })

      // 1. Fly through the portrait; words light up; the points gather into the portrait again.
      scene('.intro', 'top top', 'bottom bottom')
        .to(q('.hero__line--a'), { xPercent: -115, duration: 1.1, ease: 'power2.in' }, 0)
        .to(q('.hero__line--b'), { xPercent: 115, duration: 1.1, ease: 'power2.in' }, 0)
        .to(q('.hero__side'), { opacity: 0, y: -60, duration: 0.5 }, 0)
        .to(intro, { burst: 1, duration: 1.25, ease: 'power1.in' }, 0)
        .fromTo(q('.say .w'), { opacity: 0.08, y: 24, rotateX: -50 }, { opacity: 1, y: 0, rotateX: 0, duration: 0.35, stagger: 0.03 }, 0.85)
        .fromTo(q('.say'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25 }, 0.75)
        .to(intro, { back: 1, duration: 1.2, ease: 'power1.inOut' }, 1.15)
        .to({}, { duration: 0.35 })
        .addLabel('leave')
        .to(intro, { out: 1, duration: 0.8 }, 'leave')
        .to(q('.say'), { yPercent: -60, opacity: 0, scale: 0.94, duration: 0.8, ease: 'power1.in' }, 'leave')

      // 2. Work: one project at a time; each fades up as the last one fades out. One unit = one project.
      const media = q('.shot'), info = q('.proj__info'), panel = q('.proj')
      const tl = scene('.work', 'top bottom', 'bottom bottom')
      projects.forEach((_, i) => {
        const c = i + LOCK // project i is settled here
        if (i) tl
          .fromTo(media[i], { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.2, ease: 'power2.out' }, c - 0.2)
          .fromTo(info[i], { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.16, ease: 'power2.out' }, c - 0.16)
        tl.set(panel[i], { pointerEvents: 'auto' }, i ? c - 0.1 : 0)
        if (i < N - 1) tl
          .to([media[i], info[i]], { y: -30, opacity: 0, duration: 0.14, ease: 'power1.in' }, c + 0.66)
          .set(panel[i], { pointerEvents: 'none' }, c + 0.75)
      })
      tl.set({}, {}, N + HOLD)

      // Certificates: the latches flip, the lid lifts, and the certificates fly out of the box to their places.
      const stage = q('.certs__stage')[0] as HTMLElement | undefined
      if (stage) {
        const boxEl = q('.box')[0] as HTMLElement, cards = q('.cert') as HTMLElement[], links = q('.cert a'), n = cards.length
        /** A point in an element, measured from the stage and blind to transforms (so nothing it measures may be placed with one). */
        const at = (el: HTMLElement, fy = 0.5) => {
          let x = el.offsetWidth / 2, y = el.offsetHeight * fy
          for (let e: HTMLElement | null = el; e && e !== stage; e = e.offsetParent as HTMLElement | null) { x += e.offsetLeft; y += e.offsetTop }
          return [x, y]
        }
        const fromBox = (axis: 0 | 1) => (_: number, el: HTMLElement) => at(boxEl, MOUTH)[axis] - at(el)[axis]
        /** When each card leaves: in reading order, but on the right the outer card goes before the inner one, so neither flies through the other. */
        const leave = (i: number) => (i % 4 === 2 && i + 1 < n ? i + 1 : i % 4 === 3 ? i - 1 : i) * 0.12
        const mm = gsap.matchMedia()
        mm.add(PINNED, () => {
          gsap.set(cards, { opacity: 0 })
          gsap.set(q('.cert h3, .cert p'), { opacity: 0 }) // the picture flies alone; its words come in as it lands, not across the black case
          gsap.set(links, { pointerEvents: 'none' }) // nothing to click until it has landed
          scene('.certs', 'top top', 'bottom bottom')
            .fromTo(box, { open: 0, turn: 0.3 }, { open: 1, turn: 0.66, duration: 1.3 }, 0) // latches to about 0.4, then the lid
            .fromTo(box, { out: 0 }, { out: 1, duration: (n - 1) * 0.12 + 0.3 }, 1)
            .fromTo(cards, { x: fromBox(0), y: fromBox(1), scale: 0.3, rotation: i => (i % 2 ? 16 : -16) + i },
              { x: 0, y: 0, scale: 1, rotation: 0, duration: 0.6, ease: 'power2.out', stagger: leave }, 1)
            .fromTo(cards, { opacity: 0 }, { opacity: 1, duration: 0.03, stagger: leave }, 1) // solid while it is still over the box
            .fromTo(q('.cert h3'), { opacity: 0 }, { opacity: 1, duration: 0.2, stagger: leave }, 1.4)
            .fromTo(q('.cert p'), { opacity: 0 }, { opacity: 1, duration: 0.2, stagger: leave }, 1.4)
            .set(links, { pointerEvents: 'auto', stagger: leave }, 1.6)
            .to({}, { duration: 0.35 })
        })
        // no room for that: once the whole box is on screen it opens on the way up, and when the lid is most of the way the first row
        // drops out from behind it. One timeline, so that order holds at every size. The other rows fade up as usual.
        // (The second condition only makes this run again when a phone is turned, since the first row changes.)
        mm.add({ flow: `not all and ${PINNED}`, tall: '(orientation: portrait)' }, c => {
          if (!c.conditions!.flow) return
          const first = cards.filter(card => card.offsetTop === cards[0].offsetTop)
          gsap.set(first, { translate: 'none', transition: 'none' }) // off the general fade-up, which would fight the scrub
          gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: boxEl, start: 'bottom bottom', end: 'top 4%', scrub: true, invalidateOnRefresh: true } })
            .fromTo(box, { open: 0, turn: 0.3 }, { open: 1, turn: 0.66, duration: 0.65 }, 0)
            .fromTo(box, { out: 0 }, { out: 1, duration: 0.5 }, 0.5)
            .fromTo(first, { y: () => -boxEl.offsetHeight * 0.4, scale: 0.6, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: 0.45, ease: 'power2.out', stagger: 0.04 }, 0.5)
        })
      }

      // 3. Repos: the blue sheet flattens as it rises.
      gsap.fromTo(q('.repos'), { '--curve': 1 }, { '--curve': 0, ease: 'none', scrollTrigger: { trigger: q('.repos')[0], start: 'top bottom', end: 'top 15%', scrub: true } })

      // 4. Contact: the points come back together as the portrait.
      scene('.contact', 'top 80%', 'bottom bottom')
        .to(end, { burst: 0, duration: 1, ease: 'power1.inOut' }, 0)
        .fromTo(q('.contact h2 .w'), { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.3, stagger: 0.06, ease: 'power2.out' }, 0.2)
        .fromTo(q('.contact__body > *'), { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.25, stagger: 0.07 }, 0.5)
    }, root)

    // Repos, wins, about, toolkit: each block fades up once as it enters (Home.css, .rise)
    const rise = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rise.unobserve(e.target) } }), { rootMargin: '0px 0px -8% 0px' })
    q('.rise').forEach(el => rise.observe(el))

    land()
    tone()
    document.fonts.ready.then(() => ScrollTrigger.refresh())
    return () => { rise.disconnect(); ctx.revert(); head.removeAttribute('style'); head.classList.remove('is-away'); gsap.ticker.remove(raf); lenis.destroy(); scroller.lenis = null }
  }, [reduced, intro, end, box])

  /** Tabbing to a project that is off stage scrolls it on. */
  const showProject = (i: number) => {
    const el = root.current!.querySelector<HTMLElement>('.work')!
    const y = el.getBoundingClientRect().top + scrollY - innerHeight + (i + LOCK + 0.1) * (el.offsetHeight / (N + HOLD))
    if (Math.abs(y - scrollY) > innerHeight * 0.35) scroller.lenis?.scrollTo(y, { duration: 1 })
  }

  /** Keyboard focus never lands on something the scroll has faded out: bring its scene on first. */
  const onFocus = (e: FocusEvent) => {
    const el = e.target as HTMLElement, lenis = scroller.lenis
    if (!lenis || !el.matches('a:focus-visible, button:focus-visible') || el.closest('.work')) return
    if (el.closest('.contact')) return scrollToId('contact', true)
    const certs = el.closest<HTMLElement>('.certs')
    if (certs && matchMedia(PINNED).matches) return lenis.scrollTo(certs.offsetTop + certs.offsetHeight - innerHeight, { immediate: true, force: true }) // the end of that scene, where every certificate is out
    if (el.closest('.intro')) return scrollToId('top', true)
    const r = el.getBoundingClientRect()
    if (r.top < 80 || r.bottom > innerHeight * 0.65) lenis.scrollTo(scrollY + r.top - innerHeight * 0.4, { immediate: true, force: true })
  }

  const copy = async () => {
    try { await navigator.clipboard.writeText(site.email) } catch { location.href = `mailto:${site.email}`; return }
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <main id="main" tabIndex={-1} className="story" data-motion={!reduced} ref={root} onFocus={onFocus}>
      <section className="intro" id="top" aria-label="Introduction">
        <div className="intro__stage stage">
          <h1 className="hero__name" tabIndex={-1}>
            <span className="hero__line hero__line--a"><span>Daksh</span></span>{' '}
            <span className="hero__line hero__line--b"><span>Wadhwa</span></span>
          </h1>
          <img className="hero__photo" src="/me.jpg" alt="Daksh Wadhwa speaking into a microphone" width={900} height={1125} />
          {!reduced && <Swarm state={intro} place={introPlace} />}
          <div className="hero__side">
            <p className="hero__thesis">{rich('I build AI agents that *check their own work* before they ship.')}</p>
            <p className="hero__cta">
              <a className="btn btn--blue" href="#work" onClick={e => { e.preventDefault(); scrollToId('work') }}>See my projects <span aria-hidden="true">↓</span></a>
              {site.resume && <a className="btn" href={site.resume} target="_blank" rel="noreferrer">Résumé<span className="sr-only"> (PDF, opens in a new tab)</span></a>}
            </p>
            <p className="hero__meta"><span className="live">{site.status}</span><span>NIT Hamirpur · {clock} {site.timeZoneLabel}</span></p>
          </div>
          <p className="say"><Words text={site.statement} /></p>
        </div>
      </section>

      <section className="work" id="work" data-land="0.1" aria-labelledby="work-h" style={{ '--n': N } as CSSProperties}>
        <div className="work__stage stage">
          <h2 className="work__head" id="work-h">Projects</h2>
          {projects.map((p, i) => (
            <article className="proj" key={p.title} onFocus={() => showProject(i)}>
              <Link className="shot" to={caseHref(p)} tabIndex={-1} aria-hidden="true">
                <img loading="lazy" sizes="(max-aspect-ratio: 1 / 1) 92vw, 56vw" {...p.image} alt="" width={1440} height={900} />
              </Link>
              <div className="proj__info">
                <p className="proj__n">{pad(i + 1)} / {pad(N)}</p>
                <h3 className="proj__name">{p.title}</h3>
                <p className="proj__kind">{p.kind}</p>
                {p.context && <p className="proj__for">{p.context}</p>}
                <p className="proj__metric"><b>{p.metrics[0].value}</b> <span>{p.metrics[0].label}</span></p>
                <p><Link className="btn btn--blue" to={caseHref(p)}>Open the case<span className="sr-only">: {p.title}</span> <span aria-hidden="true">→</span></Link></p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="repos" aria-labelledby="repos-h">
        <h2 className="head rise" id="repos-h">More projects</h2>
        <ul>
          {bigRepos.map(a => (
            <li key={a.title} className="repo rise">
              <a className="repo__main" href={a.href} target="_blank" rel="noreferrer">
                <span className="repo__name">{a.title}</span>
                <span className="repo__kind">{a.kind}</span>
                <img loading="lazy" sizes="22rem" {...a.image} alt="" width={1440} height={900} />
                <span className="sr-only"> (GitHub, opens in a new tab)</span>
              </a>
              {a.live && <a className="repo__live" href={a.live} target="_blank" rel="noreferrer">Live site <span aria-hidden="true">↗</span><span className="sr-only"> for {a.title} (opens in a new tab)</span></a>}
            </li>
          ))}
        </ul>
        <ul className="repos__more rise">
          {otherRepos.map(a => <li key={a.title}><a href={a.href} target="_blank" rel="noreferrer"><b>{a.title}</b> <span>{a.kind}</span><span className="sr-only"> (GitHub, opens in a new tab)</span></a></li>)}
        </ul>
      </section>

      <section className="record" id="wins" aria-labelledby="wins-h">
        <h2 className="head rise" id="wins-h">Wins</h2>
        <ul>
          {highlights.map(h => (
            <li className="stat rise" key={h.title}>
              <b>{h.stat}</b>
              <h3>{h.title}</h3>
              <p>{h.detail}</p>
            </li>
          ))}
        </ul>
      </section>

      {certs.length > 0 && (
        <section className="certs" id="certs" aria-labelledby="certs-h">
          <div className="certs__stage stage">
            <h2 className="head rise" id="certs-h">Certificates</h2>
            <div className="box">
              <CoolBox state={box} onFail={() => scroller.lenis && ScrollTrigger.refresh()} />
            </div>
            <ul>
              {certs.map(c => (
                <li key={c.image} className="cert rise">
                  <a href={c.image} target="_blank" rel="noreferrer" title={c.title}>
                    <img src={c.image} alt="" loading="lazy" width={424} height={300} />
                    <h3>{c.title}</h3>
                    <p>{c.year} · {c.issuer}<span className="sr-only"> (opens the certificate in a new tab)</span></p>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="about" id="about" aria-labelledby="about-h">
          <div className="about__copy">
            <h2 className="head rise" id="about-h">{rich(site.about.title)}</h2>
            <dl>
              {site.about.facts.map(f => <div className="about__row rise" key={f.label}><dt>{f.label}</dt><dd>{f.text}</dd></div>)}
              {roles.map(r => <div className="about__row rise" key={r.title}><dt>{r.title}</dt><dd><b>{r.org}.</b> {r.text}</dd></div>)}
            </dl>
          </div>
          <div className="card rise">
            <a className="card__qr" href={LINKEDIN} target="_blank" rel="noreferrer">
              <img src="/linkedin-qr.svg" alt="QR code for Daksh's LinkedIn profile" width={320} height={320} loading="lazy" />
              <span className="card__name">{site.fullName}</span>
              <span>Scan or tap for LinkedIn <span aria-hidden="true">↗</span></span>
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
      </section>

      <section className="tools" aria-labelledby="tools-h">
        <h2 className="sr-only" id="tools-h">Toolkit</h2>
        {toolkit.map(t => (
          <div className="tool rise" key={t.title}>
            <h3>{t.title}</h3>
            <p>{t.description}</p>
            <p className="tool__seen">Used in {t.seen.map((n, i) => {
              const at = seenAt(n)
              return <span key={n}>{i > 0 && ', '}{at.to ? <Link to={at.to}>{n}</Link> : <a href={at.href} target="_blank" rel="noreferrer">{n}<span className="sr-only"> (opens in a new tab)</span></a>}</span>
            })}</p>
          </div>
        ))}
      </section>

      <section className="contact" id="contact" data-land="0.7" aria-label="Contact">
        <div className="contact__stage stage">
          <Swarm state={end} place={endPlace} />
          <div className="contact__copy">
            <h2><Words text="Got a claim *that needs proving?*" /></h2>
            <div className="contact__body">
              <p className="contact__note">{site.contactNote}</p>
              <a className="contact__mail" href={`mailto:${site.email}`}>{site.email}</a>
              <p className="contact__row">
                <button type="button" className="btn btn--blue" onClick={copy}>{copied ? 'Copied ✓' : 'Copy address'}</button>
                {site.resume && <a className="btn" href={site.resume} target="_blank" rel="noreferrer">Résumé ↗<span className="sr-only"> (PDF, opens in a new tab)</span></a>}
                <span className="sr-only" aria-live="polite">{copied ? 'Email address copied' : ''}</span>
              </p>
              <ul className="contact__social">
                {site.socials.map(s => <li key={s.label}><a href={s.href} target="_blank" rel="noreferrer">{s.label}<span className="sr-only"> (opens in a new tab)</span></a></li>)}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
