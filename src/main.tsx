import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import '@fontsource/martian-mono/latin-400.css'
import '@fontsource/martian-mono/latin-500.css'
import './styles.css'
import App from './App'

if ('scrollRestoration' in history) history.scrollRestoration = 'manual'

const root = document.getElementById('root')!
const app = (
  <StrictMode>
    <App />
  </StrictMode>
)
// Production HTML is prerendered (see prerender.mjs); dev starts empty.
// Hydrate only when the baked page is this URL's; a host fallback (404.html for /nope, or index.html) is redrawn instead.
const clean = (p: string) => p.replace(/(\.html)?\/*$/, '') || '/'
if (root.hasChildNodes() && clean(root.dataset.url || '') === clean(location.pathname)) hydrateRoot(root, app)
else { root.replaceChildren(); createRoot(root).render(app) }
