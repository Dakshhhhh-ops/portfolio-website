// Browser checks against the built site: npm run build && npm test   (or: npm test -- https://the-live-site)
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { preview } from 'vite'

const given = process.argv[2]
const server = given ? null : await preview({ preview: { port: 4399, strictPort: true }, logLevel: 'error' })
const U = given ?? 'http://localhost:4399'
const browser = await chromium.launch({ channel: 'chrome' })
let failed = 0
const errors = []
const open = async (path = '/', opts = {}) => {
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 810 }, ...opts })).newPage()
  page.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) errors.push(m.text()) })
  page.on('pageerror', e => errors.push(e.message))
  await page.goto(U + path)
  await page.waitForTimeout(1200)
  return page
}
const test = async (name, fn) => {
  try { await fn(); console.log('PASS', name) } catch (e) { failed++; console.log('FAIL', name, '\n    ', e.message.split('\n').slice(0, 4).join(' ')) }
}
const y = p => p.evaluate(() => Math.round(scrollY))
const opacity = p => p.evaluate(() => { let o = 1; for (let e = document.activeElement; e; e = e.parentElement) o *= +getComputedStyle(e).opacity; return o })

await test('keys scroll the page', async () => {
  const p = await open()
  await p.keyboard.press('PageDown'); await p.waitForTimeout(900)
  assert.ok(await y(p) > 300)
})
await test('section link updates the address and Back returns', async () => {
  const p = await open()
  await p.click('nav >> text=About'); await p.waitForTimeout(2200)
  assert.equal(new URL(p.url()).hash, '#about'); assert.ok(await y(p) > 3000)
  await p.goBack(); await p.waitForTimeout(800)
  assert.equal(await y(p), 0)
})
await test('reload keeps your place', async () => {
  const p = await open('/#about')
  await p.mouse.wheel(0, 300); await p.waitForTimeout(1500)
  const before = await y(p)
  await p.reload(); await p.waitForTimeout(1200)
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
    await p.keyboard.press('Tab'); await p.waitForTimeout(1250)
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
    await p.waitForTimeout(1500)
    assert.equal(await p.evaluate(() => (location.pathname === '/') === !!document.querySelector('.story')), true, `after ${wait}ms`)
    if (new URL(p.url()).pathname !== '/') { await p.evaluate(() => history.back()); await p.waitForTimeout(1200) }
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
      await p.waitForTimeout(900)
      const r = await p.evaluate(i => ['.shot', '.proj__info'].map(s => { const b = document.querySelectorAll(s)[i].getBoundingClientRect(); return [b.top, b.bottom, (b.top + b.bottom) / 2 - innerHeight / 2] }), i)
      for (const [top, bottom, off] of r) assert.ok(top >= 0 && bottom <= height && Math.abs(off) < 3, `project ${i + 1} at ${width}x${height}: ${r}`)
    }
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
