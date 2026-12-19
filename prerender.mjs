// 404: unknown paths get dist/404/index.html only if the host maps them to it with a 404 status.
// There is no host config in this repo yet (no vercel.json / netlify _redirects), so /nope can still answer 200.
// Bakes every page into dist/<path>/index.html so each one paints before the JS loads.
import fs from 'node:fs/promises'
const { render, routes } = await import('./dist-ssr/entry-server.js')
const shell = await fs.readFile('dist/index.html', 'utf8')
if (!shell.includes('<div id="root"></div>')) throw new Error('root placeholder not found')
for (const url of routes) {
  const dir = 'dist' + (url === '/' ? '' : url)
  await fs.mkdir(dir, { recursive: true })
  let html = shell.replace('<div id="root"></div>', `<div id="root" data-url="${url}">${render(url)}</div>`)
  if (url === '/404') html = html.replace('</head>', '<meta name="robots" content="noindex"></head>')
  await fs.writeFile(`${dir}/index.html`, html)
  // Also /about.html, so /about (no trailing slash) gets its own page, not the home fallback.
  if (url !== '/') await fs.writeFile(`${dir}.html`, html)
}
await fs.rm('dist-ssr', { recursive: true })
console.log('prerendered', routes.length, 'pages')
