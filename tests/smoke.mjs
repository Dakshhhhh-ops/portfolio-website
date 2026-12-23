// Browser checks against the built site: npm run build && npm test   (or: npm test -- https://the-live-site)
// A second word runs only the tests whose name contains it. Until real certificates are in content.ts a build has no
// certificates section, so that test reports SKIP there; run it against the dev server, which has samples:
//   npm test -- http://localhost:5173 certificates
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { preview } from 'vite'

const [given, only] = process.argv.slice(2)
const server = given ? null : await preview({ preview: { port: 4399, strictPort: true }, logLevel: 'error' })
const U = given ?? 'http://localhost:4399'
const browser = await chromium.launch({ channel: 'chrome' })
let failed = 0
const errors = []
/** Waits on the page, not the clock, so a busy machine cannot fail a test: true after three calm reads in a row, false if `tries` run out (15s). */
const settle = async (p, calm, tries = 100) => { let ok = 0; for (let i = 0; ok < 3 && i < tries; i++) { await p.waitForTimeout(150); ok = await calm() ? ok + 1 : 0 } return ok >= 3 }
/** Calm when what `read` returns stops changing. */
const still = (p, read, what) => { let last; return settle(p, async () => { const now = JSON.stringify(await read()); const same = now === last; last = now; return same }).then(ok => { if (!ok) throw new Error(`${what} never came to rest`) }) }
const wipeDone = async p => { if (!await settle(p, () => p.evaluate(() => getComputedStyle(document.querySelector('.wipe')).visibility === 'hidden'))) throw new Error('the page wipe never left the screen') }
const scrollDone = p => still(p, () => p.evaluate(() => scrollY + [...document.querySelectorAll('.shot')].map(e => e.getBoundingClientRect().top).join()), 'the scroll')
const opacity = p => p.evaluate(() => { let o = 1; for (let e = document.activeElement; e; e = e.parentElement) o *= +getComputedStyle(e).opacity; return o })

/** The page is there, its fonts are in, and nothing is still moving. */
const ready = async p => { await p.waitForFunction(() => document.fonts.status === 'loaded' && !!document.querySelector('main'), null, { timeout: 30000 }); await scrollDone(p) }
const open = async (path = '/', opts = {}) => {
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 810 }, ...opts })).newPage()
  page.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) errors.push(m.text()) })
  page.on('pageerror', e => errors.push(e.message))
  await page.goto(U + path)
  await ready(page)
  return page
}
const test = async (name, fn) => {
  if (only && !name.includes(only)) return
  try { console.log(await fn() === 'skip' ? 'SKIP' : 'PASS', name) } catch (e) { failed++; console.log('FAIL', name, '\n    ', e.message.split('\n').slice(0, 4).join(' ')) }
}
const y = p => p.evaluate(() => Math.round(scrollY))

await test('keys scroll the page', async () => {
  const p = await open()
  await p.keyboard.press('PageDown'); await scrollDone(p)
  assert.ok(await y(p) > 300)
})
await test('section link updates the address and Back returns', async () => {
  const p = await open()
  await p.click('nav >> text=About'); await scrollDone(p)
  assert.equal(new URL(p.url()).hash, '#about'); assert.ok(await y(p) > 3000)
  await p.goBack(); await scrollDone(p)
  assert.equal(await y(p), 0)
})
await test('reload keeps your place', async () => {
  const p = await open('/#about')
  await p.mouse.wheel(0, 300); await scrollDone(p)
  const before = await y(p)
  await p.reload(); await ready(p)
  assert.ok(before > 3000 && Math.abs(await y(p) - before) < 5, `${before} -> ${await y(p)}`)
})
await test('skip link moves focus without a page change', async () => {
  for (const path of ['/', '/work/nova']) {
    const p = await open(path)
    await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(150)
    assert.equal(await p.evaluate(() => document.activeElement.id), 'main')
    assert.equal(await p.evaluate(() => getComputedStyle(document.querySelector('.wipe')).visibility), 'hidden')
  }
})
await test('every focused control is visible', async () => {
  const p = await open()
  const n = await p.evaluate(() => [...document.querySelectorAll('main :is(a,button):not([tabindex="-1"])')].filter(e => e.offsetParent).length)
  await p.focus('.header nav a:last-child')
  for (let i = 0; i < n; i++) {
    await p.keyboard.press('Tab'); await scrollDone(p); await p.waitForTimeout(500) // the fade-up
    const what = await p.evaluate(() => document.activeElement.textContent.slice(0, 40))
    assert.ok(await opacity(p) > 0.6, `${what}: opacity ${await opacity(p)}`)
    assert.ok(await p.evaluate(() => { const r = document.activeElement.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight }), `${what}: off screen`)
  }
})
await test('Back during the page change lands on the right page', async () => {
  const p = await open()
  for (const wait of [0, 120, 250, 400, 600]) {
    await p.evaluate(() => document.querySelector('.proj .btn').click()); await p.waitForTimeout(wait)
    if (new URL(p.url()).pathname !== '/') await p.evaluate(() => history.back())
    await wipeDone(p)
    assert.equal(await p.evaluate(() => (location.pathname === '/') === !!document.querySelector('.story')), true, `after ${wait}ms`)
    if (new URL(p.url()).pathname !== '/') { await p.evaluate(() => history.back()); await wipeDone(p) }
  }
})
await test('a cancelled swipe stays on the case', async () => {
  const p = await open('/work/nova', { viewport: { width: 390, height: 844 }, hasTouch: true })
  const swipe = end => p.evaluate(end => {
    const el = document.querySelector('main')
    const ev = (t, x) => { const touch = new Touch({ identifier: 1, target: el, clientX: x, clientY: 400 }); el.dispatchEvent(new TouchEvent(t, { touches: /end|cancel/.test(t) ? [] : [touch], changedTouches: [touch], bubbles: true })) }
    ev('touchstart', 350); ev('touchmove', 100); ev(end, 100)
  }, end)
  await swipe('touchcancel'); await p.waitForTimeout(900)
  assert.match(p.url(), /nova$/)
  await swipe('touchend'); await p.waitForTimeout(1200)
  assert.match(p.url(), /intent-replay$/)
})
await test('reduced motion: nothing in the intro overlaps', async () => {
  for (const viewport of [{ width: 1440, height: 810 }, { width: 390, height: 844 }]) {
    const p = await open('/', { viewport, reducedMotion: 'reduce' })
    await p.waitForSelector('.story[data-motion="false"]') // the plain layout is in
    const hit = await p.evaluate(() => {
      const r = ['.hero__name', '.hero__side', '.hero__photo', '.say'].map(s => [s, document.querySelector(s).getBoundingClientRect()])
      return r.flatMap(([a, x], i) => r.slice(i + 1).filter(([, z]) => x.left < z.right - 1 && z.left < x.right - 1 && x.top < z.bottom - 1 && z.top < x.bottom - 1).map(([b]) => a + b))
    })
    assert.deepEqual(hit, [])
  }
})
await test('projects stay centred and uncut after a resize', async () => {
  const p = await open('/', { viewport: { width: 1280, height: 640 } })
  for (const [width, height] of [[1280, 640], [1903, 793], [1440, 900]]) {
    await p.setViewportSize({ width, height }); await p.waitForTimeout(600)
    for (let i = 0; i < 6; i++) {
      await p.evaluate(i => { const w = document.querySelector('.work'); scrollTo(0, w.offsetTop - innerHeight + (i + 1.3) * w.offsetHeight / 6.6) }, i)
      const read = () => p.evaluate(i => ['.shot', '.proj__info'].map(s => { const b = document.querySelectorAll(s)[i].getBoundingClientRect(); return [b.top, b.bottom, (b.top + b.bottom) / 2 - innerHeight / 2] }), i)
      const good = r => r.every(([top, bottom, off]) => top >= 0 && bottom <= height && Math.abs(off) < 3)
      await settle(p, async () => good(await read()), 40) // the scroll scenes re-measure a moment after a resize; the assert below reports it if they never do
      const r = await read()
      assert.ok(good(r), `project ${i + 1} at ${width}x${height}: ${r}`)
    }
  }
})
await test('certificates leave from the box, land clear of each other, and stay readable on small screens', async () => {
  const cards = p => p.evaluate(() => [...document.querySelectorAll('.cert')].map(e => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e), m = new DOMMatrix(cs.transform); return [r.left, r.top, r.right, r.bottom, +cs.opacity, Math.hypot(m.a, m.b)] })) // last is its scale: the box it is drawn in also grows with its tilt
  const to = async (p, k) => { await p.evaluate(k => { const e = document.querySelector('.certs'); scrollTo(0, e.offsetTop + (e.offsetHeight - innerHeight) * k) }, k); await still(p, () => cards(p), 'the certificates') }
  for (const [width, height] of [[1280, 640], [1440, 810], [1920, 1080]]) {
    const p = await open('/', { viewport: { width, height } })
    if (!await p.$('.certs')) return 'skip' // no certificates in content.ts yet: the section is not rendered
    await to(p, 0)
    await p.waitForFunction(() => document.querySelector('.box').dataset.box, null, { timeout: 60000 })
    assert.equal(await p.evaluate(() => document.querySelector('.box').dataset.box), 'on', 'the box did not start')
    assert.ok((await cards(p)).every(c => c[4] === 0), 'certificates show before the lid opens')
    // in flight: a certificate that has only just left is still small, and must be over the box, not beside it
    const box = await p.evaluate(() => { const r = document.querySelector('.box').getBoundingClientRect(); return [r.left + r.width * 0.15, r.top + r.height * 0.15, r.right - r.width * 0.15, r.bottom - r.height * 0.05] })
    const seen = new Set()
    for (let k = 0.3; k < 0.62; k += 0.015) {
      await to(p, k)
      for (const [i, [l, t, r, b, o, scale]] of (await cards(p)).entries()) if (o > 0.2 && scale < 0.5) {
        const x = (l + r) / 2, y = (t + b) / 2
        assert.ok(x > box[0] && x < box[2] && y > box[1] && y < box[3], `certificate ${i + 1} is leaving at (${Math.round(x)}, ${Math.round(y)}), outside the box ${box.map(Math.round)}, at ${width}x${height}`)
        seen.add(i)
      }
    }
    assert.ok(seen.size >= 3, `saw only ${seen.size} certificates leaving the box at ${width}x${height}`)
    await to(p, 1)
    const out = await cards(p)
    for (const [i, [l, t, r, b, o]] of out.entries()) {
      assert.ok(o === 1 && l >= 0 && t >= 0 && r <= width && b <= height, `certificate ${i + 1} at ${width}x${height}: ${[l, t, r, b, o].map(Math.round)}`)
      for (const [j, [l2, t2, r2, b2]] of out.entries()) assert.ok(j <= i || l >= r2 || l2 >= r || t >= b2 || t2 >= b, `certificates ${i + 1} and ${j + 1} overlap at ${width}x${height}`)
    }
    // landed: every one can be clicked on its picture, and the pictures are one size and big enough to tell apart
    assert.ok(await p.evaluate(() => [...document.querySelectorAll('.cert a')].every(a => { const r = a.querySelector('img').getBoundingClientRect(); return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest('a') === a })), `a landed certificate cannot be clicked at ${width}x${height}`)
    const tall = await p.evaluate(() => [...document.querySelectorAll('.cert img')].map(e => Math.round(e.getBoundingClientRect().height)))
    assert.ok(Math.min(...tall) >= 60 && Math.max(...tall) - Math.min(...tall) <= 2, `certificate pictures at ${width}x${height} are ${tall} px tall`)
    await p.context().close()
  }
  // too small for the pinned scene (a phone either way up): the box, then a plain grid with pictures a readable size
  for (const [width, height] of [[844, 390], [390, 844]]) {
    const p = await open('/', { viewport: { width, height } })
    assert.notEqual(await p.evaluate(() => getComputedStyle(document.querySelector('.certs__stage')).position), 'sticky', `the scene is pinned at ${width}x${height}`)
    await p.evaluate(() => document.querySelectorAll('.cert')[4].scrollIntoView({ block: 'center' }))
    await still(p, () => cards(p), 'the certificates')
    const [l, t, r, b, o] = (await cards(p))[4]
    assert.ok(o > 0.9 && b - t >= 120 && l >= 0 && r <= width, `certificate 5 at ${width}x${height}: ${[l, t, r, b, o].map(Math.round)}`)
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `sideways scroll at ${width}x${height}`)
    await p.context().close()
  }
})
await test('no sideways scroll, project text clear of its screenshot', async () => {
  for (const [width, height] of [[320, 568], [390, 844], [820, 1180], [1280, 720], [1920, 1080]])
    for (const path of ['/', '/work/optiagent']) {
      const p = await open(path, { viewport: { width, height } })
      assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${path} at ${width}`)
      if (path === '/') assert.ok(await p.evaluate(() => [...document.querySelectorAll('.proj')].every(e => {
        const a = e.querySelector('.shot').getBoundingClientRect(), b = e.querySelector('.proj__info').getBoundingClientRect()
        return a.bottom <= b.top + 61 || b.right <= a.left // 61: the parked slide-in offset
      })), `overlap at ${width}`)
      await p.context().close()
    }
})
await test('every page has its own title, description and preview tags', async () => {
  const seen = new Set()
  for (const path of ['/', ...['ulysses', 'optiagent', 'nova', 'intent-replay', 'canary', 'whychain'].map(s => `/work/${s}`)]) {
    const html = await (await fetch(U + path)).text()
    const d = html.match(/<meta name="description" content="([^"]+)"/)[1]
    assert.ok(!seen.has(d), `${path} repeats a description`); seen.add(d)
    for (const tag of ['og:title', 'og:image"', 'rel="canonical"']) assert.ok(html.includes(tag), `${path} has no ${tag}`)
  }
  for (const f of ['/og.jpg', '/sitemap.xml', '/resume.pdf']) assert.equal((await fetch(U + f)).status, 200, f)
})
await test('console is clean', async () => assert.deepEqual([...new Set(errors)], []))

await browser.close()
server?.httpServer.close()
process.exit(failed ? 1 : 0)
