import type Lenis from 'lenis'

/** The home page's smooth scroller while it is mounted. */
export const scroller: { lenis: Lenis | null } = { lenis: null }

/** Glide to a section. data-land on a section = how many screens past its top it reads best. */
export function scrollToId(id: string, immediate = false) {
  const el = document.getElementById(id)
  if (!el) return
  const land = scroller.lenis ? Number(el.dataset.land ?? 0) * innerHeight : 0
  const y = id === 'top' ? 0 : el.getBoundingClientRect().top + scrollY + land
  if (scroller.lenis) scroller.lenis.scrollTo(y, { immediate, force: true, duration: 1.6 })
  else scrollTo(0, y)
}
