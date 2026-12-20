// Bakes every page into dist/<path>/index.html with its own <head>, so each one paints before the JS loads and shares properly.
// Unknown paths get dist/404.html with a 404 status from Vercel.
import fs from 'node:fs/promises'
const { render, routes, headFor, person, SITE_URL } = await import('./dist-ssr/entry-server.js')
const shell = await fs.readFile('dist/index.html', 'utf8')
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const put = (html, from, to) => { if (!html.includes(from)) throw new Error(`not found in index.html: ${from}`); return html.replace(from, () => to) }
for (const url of routes) {
  const dir = 'dist' + (url === '/' ? '' : url)
  await fs.mkdir(dir, { recursive: true })
  const h = headFor(url)
  const image = `${SITE_URL}/og.jpg`
  const head = url === '/404' ? '<meta name="robots" content="noindex">' : [
    `<link rel="canonical" href="${h.url}">`,
    `<meta property="og:type" content="website"><meta property="og:url" content="${h.url}">`,
    `<meta property="og:title" content="${esc(h.title)}"><meta property="og:description" content="${esc(h.description)}">`,
    `<meta property="og:image" content="${image}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">`,
    '<meta name="twitter:card" content="summary_large_image">',
    url === '/' ? `<script type="application/ld+json">${JSON.stringify(person).replace(/</g, '\\u003c')}</script>` : '',
  ].join('\n    ')
  let html = put(shell, '<div id="root"></div>', `<div id="root" data-url="${url}">${render(url)}</div>`)
  html = put(html, '<!--title-->', esc(h.title))
  html = put(html, '<!--description-->', esc(h.description))
  html = put(html, '</head>', `  ${head}\n  </head>`)
  await fs.writeFile(`${dir}/index.html`, html)
  // Also /about.html, so /about (no trailing slash) gets its own page, not the home fallback.
  if (url !== '/') await fs.writeFile(`${dir}.html`, html)
}
const pages = routes.filter(r => r !== '/404').map(r => `  <url><loc>${headFor(r).url}</loc></url>`)
await fs.writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.join('\n')}\n</urlset>\n`)
await fs.rm('dist-ssr', { recursive: true })
console.log('prerendered', routes.length, 'pages')
