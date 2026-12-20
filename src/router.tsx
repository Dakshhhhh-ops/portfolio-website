import { createContext, useContext, type AnchorHTMLAttributes } from 'react'
import { SITE_URL, projects, site, slug, type Project } from './content'

type Router = { path: string; go: (to: string) => void }
export const RouterContext = createContext<Router>({ path: '/', go: () => {} })
export const useRouter = () => useContext(RouterContext)

export type Route =
  | { name: 'home' | 'notfound' }
  | { name: 'case'; project: Project; index: number }

const clean = (path: string) => path.replace(/\/+$/, '') || '/'

export function match(path: string): Route {
  const p = clean(path)
  if (p === '/') return { name: 'home' }
  const m = p.match(/^\/work\/([^/]+)$/)
  if (m) {
    const index = projects.findIndex(x => slug(x.title) === m[1])
    if (index >= 0) return { name: 'case', project: projects[index], index }
  }
  return { name: 'notfound' }
}

export const caseHref = (p: Project) => `/work/${slug(p.title)}`

/** Every page, for the prerender. */
export const routes = ['/', ...projects.map(caseHref), '/404']

export function titleFor(path: string) {
  const r = match(path)
  return r.name === 'case' ? r.project.title : r.name === 'home' ? 'Daksh Wadhwa' : 'Not found'
}

/** What goes in <head> for a page: baked into its HTML by prerender.mjs, so shared links get the right words. */
export function headFor(path: string) {
  const r = match(path)
  if (r.name === 'case') {
    const d = `${r.project.kind}. ${r.project.description}`
    return { title: `${r.project.title} · Daksh Wadhwa`, url: SITE_URL + caseHref(r.project), description: d.length > 158 ? `${d.slice(0, 157).replace(/\s+\S*$/, '')}…` : d }
  }
  return {
    title: r.name === 'home' ? 'Daksh Wadhwa · AI agents that check their own work' : 'Not found · Daksh Wadhwa',
    url: `${SITE_URL}/`,
    description: 'Daksh Wadhwa, engineering student at NIT Hamirpur. Builds AI agents that check their own work. Three hackathon wins. Open to internships.',
  }
}

/** schema.org data for the home page. */
export const person = {
  '@context': 'https://schema.org', '@type': 'Person', name: site.fullName, url: `${SITE_URL}/`, image: `${SITE_URL}/og.jpg`,
  email: `mailto:${site.email}`, affiliation: { '@type': 'CollegeOrUniversity', name: 'NIT Hamirpur' }, sameAs: site.socials.map(s => s.href),
}

/** In-site link: runs the page wipe instead of a full reload. Modifier-clicks still open normally. */
export function Link({ to, onClick, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }) {
  const { path, go } = useRouter()
  return (
    <a
      href={to}
      aria-current={clean(path) === clean(to) ? 'page' : undefined}
      {...rest}
      onClick={e => {
        onClick?.(e)
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
        e.preventDefault()
        go(to)
      }}
    />
  )
}
