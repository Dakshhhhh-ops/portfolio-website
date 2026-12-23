/* The cool box: a hard case that keeps the certificates. The stickers are Daksh's and a shuttlecock hangs off the side.
   three.js lives only in this file, which CoolBox.tsx loads when the box is about to scroll into view. */
import {
  CanvasTexture, CylinderGeometry, DirectionalLight, DoubleSide, Group, HemisphereLight, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  NeutralToneMapping, NoColorSpace, PerspectiveCamera, PlaneGeometry, PointLight, RepeatWrapping, Scene,
  ShadowMaterial, Shape, ShapeGeometry, SphereGeometry, SRGBColorSpace, TorusGeometry, WebGLRenderer,
  type BufferGeometry, type Material, type Object3D,
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { site, wins } from './content'

/** Scroll writes all three. turn 0..1 swings the case round; open 0..1 flips the latches, then lifts the lid;
    out 0..1 thins the sheets inside as the certificates leave. */
export type BoxState = { turn: number; open: number; out: number }

const INK = '#0e0e0e', PAPER = '#f3f2ee', BLUE = '#2443f0'
const DISPLAY = "'Cabinet Grotesk', 'Arial Narrow', sans-serif"
// The case, in units of about 15 cm: width, depth, body height, lid height, wall, and the height of the seam
const W = 3.2, D = 2.2, BODY = 1, LID = 0.58, WALL = 0.09, FOOT = 0.05, SEAM = FOOT + BODY
const FX = W / 2, FZ = D / 2, TAU = Math.PI * 2
/** Where the key strap rests: leaning out, against the side of the case. */
const REST = 0.16
/** The lid's top takes about twice the light the sides do, which would bleach the one blue; its prints are toned down to match. */
const TOP = 0.55

type Ctx = CanvasRenderingContext2D

/** A drawing as a texture. */
function art(w: number, h: number, draw: (c: Ctx) => void) {
  const cv = Object.assign(document.createElement('canvas'), { width: w, height: h })
  draw(cv.getContext('2d')!)
  const t = new CanvasTexture(cv)
  t.colorSpace = SRGBColorSpace
  t.anisotropy = 8
  return t
}
/** Sets the largest font up to `size` that keeps `text` inside `max`. */
function fit(c: Ctx, text: string, weight: number, size: number, max: number) {
  do c.font = `${weight} ${size}px ${DISPLAY}`
  while (c.measureText(text).width > max && (size -= 2) > 10)
}

/** The name, die-cut: blue letters on a paper edge, bouncing a little. */
const wordmark = () => art(1024, 440, c => {
  c.lineJoin = c.lineCap = 'round'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.font = `900 250px ${DISPLAY}`
  const letters = [...'DAKSH'], gap = -14
  const widths = letters.map(l => c.measureText(l).width)
  const total = widths.reduce((a, b) => a + b + gap, -gap)
  const each = (draw: (l: string) => void) => {
    let x = 506 - total / 2
    letters.forEach((l, i) => {
      c.save()
      c.translate(x + widths[i] / 2, 228 + (i % 2 ? 9 : -9))
      c.transform(1, 0, -0.14, 1, 0, 0)
      c.rotate((i - 2) * 0.025)
      draw(l)
      c.restore()
      x += widths[i] + gap
    })
  }
  each(l => { c.translate(9, 12); c.strokeStyle = INK; c.lineWidth = 58; c.strokeText(l, 0, 0) })
  each(l => { c.strokeStyle = PAPER; c.lineWidth = 46; c.strokeText(l, 0, 0) })
  each(l => { c.fillStyle = BLUE; c.fillText(l, 0, 0) })
  each(l => { c.strokeStyle = INK; c.lineWidth = 5; c.strokeText(l, 0, 0) })
})

/** A round seal for the hackathon wins. */
const seal = () => art(512, 512, c => {
  c.translate(256, 256)
  c.lineJoin = 'round'
  c.beginPath()
  for (let i = 0; i < 44; i++) {
    const r = i % 2 ? 216 : 244, a = (i / 22) * Math.PI
    c.lineTo(Math.cos(a) * r, Math.sin(a) * r)
  }
  c.closePath()
  c.fillStyle = PAPER
  c.fill()
  c.strokeStyle = INK
  c.lineWidth = 9
  c.stroke()
  c.textAlign = 'center'
  c.fillStyle = BLUE
  c.font = `900 196px ${DISPLAY}`
  c.fillText(`${wins}×`, 0, 18)
  c.fillStyle = INK
  c.font = `900 74px ${DISPLAY}`
  c.fillText('WINNER', 0, 108)
})

/** The college, as a parcel label: two peaks for the hills it sits in, and the name as large as it goes. */
const college = () => art(640, 300, c => {
  c.beginPath()
  c.roundRect(14, 14, 612, 272, 38)
  c.fillStyle = PAPER
  c.fill()
  c.strokeStyle = INK
  c.lineWidth = 9
  c.stroke()
  c.fillStyle = BLUE
  c.beginPath()
  c.moveTo(48, 140); c.lineTo(112, 50); c.lineTo(142, 94); c.lineTo(168, 64); c.lineTo(220, 140)
  c.fill()
  c.fillStyle = INK
  c.textAlign = 'left'
  c.font = `900 120px ${DISPLAY}`
  c.fillText('NIT', 244, 140)
  fit(c, 'HAMIRPUR', 900, 130, 548)
  c.fillText('HAMIRPUR', 46, 252)
})

/** "Hello, my name is", with the name set large in the white. */
const hello = () => art(640, 440, c => {
  c.beginPath()
  c.roundRect(12, 12, 616, 416, 42)
  c.clip()
  c.fillStyle = BLUE
  c.fillRect(0, 0, 640, 440)
  c.fillStyle = PAPER
  c.fillRect(0, 178, 640, 200)
  c.textAlign = 'center'
  c.font = `900 100px ${DISPLAY}`
  c.fillText('HELLO', 320, 104)
  c.font = `800 50px ${DISPLAY}`
  c.fillText('my name is', 320, 160)
  c.fillStyle = INK
  c.translate(320, 330)
  c.rotate(-0.05)
  c.transform(1, 0, -0.18, 1, 0, 0)
  c.font = `900 168px ${DISPLAY}`
  c.fillText('Daksh', 0, 0)
})

/** The name plate inside the lid. */
const plate = () => art(768, 256, c => {
  c.beginPath()
  c.roundRect(8, 8, 752, 240, 26)
  c.fillStyle = PAPER
  c.fill()
  c.fillStyle = BLUE
  c.fillRect(8, 56, 752, 14)
  c.fillStyle = INK
  c.textAlign = 'center'
  const name = site.fullName.toUpperCase()
  fit(c, name, 900, 130, 690)
  c.fillText(name, 384, 192)
})

/** A sheet standing in the box: enough of a certificate to read as one. */
const sheet = () => art(512, 256, c => {
  c.fillStyle = '#fbfaf6'
  c.fillRect(0, 0, 512, 256)
  c.strokeStyle = BLUE
  c.lineWidth = 6
  c.strokeRect(14, 14, 484, 228)
  c.fillStyle = INK
  c.fillRect(150, 44, 212, 14)
  c.globalAlpha = 0.25
  for (const [y, w] of [[84, 300], [112, 250], [140, 280]]) c.fillRect(256 - w / 2, y, w, 8)
  c.globalAlpha = 1
  c.fillStyle = BLUE
  c.beginPath()
  c.arc(430, 196, 24, 0, 7)
  c.fill()
})

export async function createBox(cv: HTMLCanvasElement, state: BoxState, still: boolean) {
  // the prints are set in the site's display face; if it cannot be had they fall back, and the box still arrives
  await Promise.allSettled([900, 800].map(w => document.fonts.load(`${w} 40px 'Cabinet Grotesk'`)))

  const renderer = new WebGLRenderer({ canvas: cv, alpha: true, antialias: true })
  renderer.debug.checkShaderErrors = import.meta.env.DEV // reading the logs back makes the page wait for the driver
  renderer.shadowMap.enabled = true
  renderer.toneMapping = NeutralToneMapping // keeps the one blue blue
  const scene = new Scene()
  // Lit by three lamps and no reflected room: baking a room map froze the page for a second or more as the box arrived,
  // and at this size the difference could not be seen. Metals are dialled down to match, since they have nothing to mirror.

  // ---------- materials ----------
  const grain = art(128, 128, c => {
    const im = c.createImageData(128, 128)
    for (let i = 0; i < im.data.length; i += 4) { im.data[i] = im.data[i + 1] = im.data[i + 2] = 150 + Math.random() * 105; im.data[i + 3] = 255 }
    c.putImageData(im, 0, 0)
  })
  grain.colorSpace = NoColorSpace
  grain.wrapS = grain.wrapT = RepeatWrapping
  grain.repeat.set(5, 5)
  const solid = (color: number, roughness: number, metalness = 0) => new MeshStandardMaterial({ color, roughness, metalness: metalness * 0.3 })
  const shell = new MeshStandardMaterial({ color: 0x1d1e22, roughness: 0.8, metalness: 0.1, roughnessMap: grain, bumpMap: grain, bumpScale: 1.4 })
  const rubber = solid(0x0c0d0e, 0.95), steel = solid(0xd2d5db, 0.25, 1), blue = solid(0x2443f0, 0.5), bone = solid(0xe6e4dc, 0.6)
  const gunmetal = solid(0x565960, 0.42, 0.8) // latches and the grip

  const rb = (w: number, h: number, d: number, r = 0.03) => new RoundedBoxGeometry(w, h, d, 3, r)
  const put = <T extends Object3D>(to: Object3D, o: T, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); to.add(o); return o }
  const part = (to: Object3D, geo: BufferGeometry, mat: Material, x = 0, y = 0, z = 0) => {
    const m = put(to, new Mesh(geo, mat), x, y, z)
    m.castShadow = m.receiveShadow = true
    return m
  }
  /** A print, a hair above the surface it is stuck to. Matt, so the room's light does not wash its colour out. */
  const sticker = (to: Object3D, map: CanvasTexture, w: number, x: number, y: number, z: number, tone = 1) => {
    const im = map.image as HTMLCanvasElement
    const mat = new MeshStandardMaterial({ map, transparent: true, roughness: 0.8, depthWrite: false })
    mat.color.setScalar(tone)
    const m = put(to, new Mesh(new PlaneGeometry(w, (w * im.height) / im.width), mat), x, y, z)
    m.receiveShadow = true
    return m
  }

  // ---------- the body: four walls and a floor, so it can be looked into ----------
  const kase = put(scene, new Group())
  const mid = FOOT + BODY / 2
  for (const s of [-1, 1]) {
    part(kase, rb(W, BODY, WALL), shell, 0, mid, s * (FZ - WALL / 2))
    part(kase, rb(WALL, BODY, D - 2 * WALL), shell, s * (FX - WALL / 2), mid, 0)
    // the flange the lid closes on
    part(kase, rb(W + 0.12, 0.11, 0.16, 0.05), shell, 0, SEAM - 0.07, s * (FZ - 0.02))
    part(kase, rb(0.16, 0.11, D + 0.12, 0.05), shell, s * (FX - 0.02), SEAM - 0.07, 0)
    for (const t of [-1, 1]) {
      part(kase, rb(0.24, BODY - 0.2, 0.24, 0.09), shell, s * (FX - 0.06), FOOT + (BODY - 0.2) / 2, t * (FZ - 0.06)) // corner bumpers
      part(kase, rb(0.5, 0.07, 0.3), rubber, s * 1.05, 0.035, t * 0.7) // feet
    }
  }
  part(kase, rb(W, 0.08, D), shell, 0, FOOT + 0.04)
  const rib = (to: Object3D, along: 'x' | 'z', h: number, y: number, x: number, z: number) => part(to, along === 'x' ? rb(0.16, h, 0.07) : rb(0.07, h, 0.16), shell, x, y, z)
  const bodyRib = [BODY - 0.26, FOOT + (BODY - 0.26) / 2] as const
  for (const x of [-0.95, -0.32, 0.32, 0.95]) rib(kase, 'x', ...bodyRib, x, -(FZ + 0.015))
  for (const z of [-0.5, 0, 0.5]) rib(kase, 'z', ...bodyRib, -(FX + 0.015), z)
  for (const z of [-0.62, 0.62]) rib(kase, 'z', ...bodyRib, FX + 0.015, z) // the name tag sits between these two

  // ---------- the lid, hung on the back edge ----------
  const HZ = FZ + 0.06 // lid parts are placed from the hinge line
  const lid = put(kase, new Group(), 0, SEAM, -HZ)
  const top = 0.02 + LID
  // hollow like the body: a roof, four walls and a flange in four strips, so the open lid has depth
  const ROOF = 0.22, under = top - ROOF
  part(lid, rb(W, ROOF, D, 0.1), shell, 0, top - ROOF / 2, HZ)
  for (const s of [-1, 1]) {
    part(lid, rb(W, under + 0.02, WALL), shell, 0, 0.02 + (under + 0.02) / 2, HZ + s * (FZ - WALL / 2))
    part(lid, rb(WALL, under + 0.02, D - 2 * WALL), shell, s * (FX - WALL / 2), 0.02 + (under + 0.02) / 2, HZ)
    part(lid, rb(W + 0.12, 0.11, 0.16, 0.05), shell, 0, 0.07, HZ + s * (FZ - 0.02))
    part(lid, rb(0.16, 0.11, D + 0.12, 0.05), shell, s * (FX - 0.02), 0.07, HZ)
  }
  part(lid, rb(W - 0.5, 0.06, D - 0.46, 0.025), shell, 0, top + 0.01, HZ) // the raised panel the stickers are on
  part(lid, rb(W - 2 * WALL - 0.02, 0.03, D - 2 * WALL - 0.02, 0.012), rubber, 0, under - 0.015, HZ) // lining, up against the roof
  const lidRib = [LID - 0.2, 0.14 + (LID - 0.2) / 2] as const
  for (const s of [-1, 1]) for (const t of [-1, 1]) part(lid, rb(0.24, LID - 0.16, 0.24, 0.09), shell, s * (FX - 0.06), 0.14 + (LID - 0.16) / 2, HZ + t * (FZ - 0.06))
  for (const x of [-0.95, -0.32, 0.32, 0.95]) rib(lid, 'x', ...lidRib, x, HZ - (FZ + 0.015))
  for (const z of [-0.5, 0, 0.5]) rib(lid, 'z', ...lidRib, -(FX + 0.015), HZ + z)
  for (const z of [-0.62, 0.62]) rib(lid, 'z', ...lidRib, FX + 0.015, HZ + z)
  // hinges
  for (const x of [-0.85, 0.85]) {
    part(kase, rb(0.5, 0.2, 0.1), shell, x, SEAM - 0.11, -(FZ + 0.03))
    part(kase, new CylinderGeometry(0.03, 0.03, 0.58, 12).rotateZ(Math.PI / 2), steel, x, SEAM, -HZ)
  }

  // ---------- the front: two latches and a handle ----------
  const latches = [-0.82, 0.82].map(x => {
    part(kase, rb(0.5, 0.12, 0.1), shell, x, SEAM - 0.22, FZ + 0.04) // the catch
    part(lid, rb(0.5, 0.14, 0.1), shell, x, 0.18, HZ + FZ + 0.03)
    const g = put(lid, new Group(), x, 0.16, HZ + FZ + 0.1) // hung from the lid, so it travels with it
    part(g, new CylinderGeometry(0.036, 0.036, 0.46, 12).rotateZ(Math.PI / 2), steel) // its pin
    part(g, rb(0.42, 0.46, 0.06), gunmetal, 0, -0.2, 0)
    part(g, rb(0.24, 0.12, 0.03, 0.012), blue, 0, -0.32, 0.035) // the release tab
    part(g, rb(0.3, 0.06, 0.05, 0.02), steel, 0, -0.38, -0.04) // the hook, seen once it is flipped up
    return g
  })
  for (const x of [-0.4, 0.4]) {
    part(kase, rb(0.16, 0.18, 0.1), shell, x, SEAM - 0.26, FZ + 0.04)
    part(kase, rb(0.07, 0.3, 0.06, 0.025), rubber, x, SEAM - 0.44, FZ + 0.09)
  }
  part(kase, rb(0.9, 0.13, 0.1, 0.05), rubber, 0, SEAM - 0.6, FZ + 0.09)
  part(kase, rb(0.5, 0.145, 0.115, 0.055), gunmetal, 0, SEAM - 0.6, FZ + 0.09)

  // ---------- stickers ----------
  sticker(lid, wordmark(), 2.12, -0.28, top + 0.044, HZ + 0.06, TOP).rotation.set(-Math.PI / 2, 0, 0.09)
  sticker(lid, seal(), 0.66, 1, top + 0.047, HZ - 0.4, TOP).rotation.set(-Math.PI / 2, 0, -0.22)
  sticker(lid, plate(), 1.6, 0, under - 0.034, HZ).rotation.x = Math.PI / 2
  sticker(kase, college(), 0.9, 0.95, 0.38, FZ + 0.004).rotation.z = -0.03
  sticker(kase, hello(), 0.96, FX + 0.004, 0.48, -0.01).rotation.set(0, Math.PI / 2, 0.04)

  // ---------- inside: the certificates, and a light that comes up as the lid does ----------
  const glow = put(kase, new PointLight(0x4a6bff, 0, 7, 1.5), 0, 0.6, 0)
  const paper = new MeshStandardMaterial({ map: sheet(), roughness: 0.8 })
  const sheets = Array.from({ length: 7 }, (_, i) => { // 0 is at the back
    const s = part(kase, rb(2.3, 0.74, 0.016, 0.006), paper, ((i % 3) - 1) * 0.06, 0, -0.62 + i * 0.2)
    s.rotation.set(-0.16, 0, ((i % 3) - 1) * 0.02)
    return s
  })

  // ---------- the shuttlecock, a charm on a key strap ----------
  const hang = put(kase, new Group(), FX + 0.115, SEAM - 0.22, 0.8)
  part(kase, rb(0.05, 0.14, 0.16, 0.02), steel, FX + 0.02, SEAM - 0.2, 0.8)
  part(kase, new TorusGeometry(0.05, 0.011, 8, 24), steel, FX + 0.075, SEAM - 0.22, 0.8)
  part(hang, rb(0.014, 0.16, 0.1, 0.006), solid(0x2443f0, 0.85), 0, -0.08, 0)
  part(hang, rb(0.02, 0.028, 0.085, 0.005), bone, 0, -0.115, 0)
  part(hang, new TorusGeometry(0.034, 0.008, 8, 28), steel, 0, -0.185, 0)
  const cock = put(hang, new Group(), 0, -0.205, 0)
  cock.scale.setScalar(0.6) // small on purpose: the quills and bands below are drawn thick so they survive at this size
  {
    const cork = solid(0xf4efe2, 0.7), feather = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, side: DoubleSide }), stem = solid(0x8b8d94, 0.6)
    part(cock, new SphereGeometry(0.075, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), cork, 0, -0.075)
    part(cock, new CylinderGeometry(0.075, 0.07, 0.06, 24), cork, 0, -0.105)
    part(cock, new CylinderGeometry(0.079, 0.076, 0.032, 24), blue, 0, -0.116)
    // sixteen feathers down a cone: a quill each, and a vane on its lower half
    const r0 = 0.055, y0 = -0.13, r1 = 0.19, y1 = -0.5
    const len = Math.hypot(r1 - r0, y1 - y0), lean = Math.atan2(r1 - r0, y0 - y1), half = 0.046, from = -len * 0.42
    const vane = new Shape()
    vane.moveTo(0, from)
    vane.quadraticCurveTo(-half, from - 0.04, -half, -len + 0.05)
    vane.quadraticCurveTo(-half, -len, 0, -len - 0.012)
    vane.quadraticCurveTo(half, -len, half, -len + 0.05)
    vane.quadraticCurveTo(half, from - 0.04, 0, from)
    const vaneGeo = new ShapeGeometry(vane, 6).rotateY(Math.PI / 2)
    const quill = new CylinderGeometry(0.011, 0.009, len, 6).translate(0, -len / 2, 0)
    for (let i = 0; i < 16; i++) {
      const spoke = put(cock, new Group())
      spoke.rotation.y = (i / 16) * TAU
      const f = put(spoke, new Group(), r0, y0, 0)
      f.rotation.z = lean
      part(f, quill, stem)
      part(f, vaneGeo, feather).rotation.y = 0.35 // each one overlaps the next
    }
    for (const t of [0.26, 0.46]) part(cock, new TorusGeometry(r0 + (r1 - r0) * t + 0.008, 0.01, 6, 32).rotateX(Math.PI / 2), blue, 0, y0 + (y1 - y0) * t)
  }

  // ---------- floor, light, camera ----------
  const floor = put(scene, new Mesh(new PlaneGeometry(40, 40), new ShadowMaterial({ opacity: 0.2 })))
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  const contact = art(128, 128, c => {
    const g = c.createRadialGradient(64, 64, 20, 64, 64, 64)
    g.addColorStop(0, 'rgb(14 14 14 / 0.5)')
    g.addColorStop(1, 'rgb(14 14 14 / 0)')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
  put(kase, new Mesh(new PlaneGeometry(W + 1.1, D + 1.1), new MeshBasicMaterial({ map: contact, transparent: true, depthWrite: false })), 0, 0.004).rotation.x = -Math.PI / 2
  const key = put(scene, new DirectionalLight(0xffffff, 2.6), -2.4, 10, 3.6)
  key.castShadow = true
  key.shadow.mapSize.setScalar(cv.clientWidth > 480 ? 2048 : 1024) // a phone's canvas is a third the size
  key.shadow.radius = 7
  key.shadow.bias = -0.0004
  key.shadow.normalBias = 0.02
  Object.assign(key.shadow.camera, { left: -4.4, right: 4.4, top: 4.4, bottom: -4.4, near: 1, far: 26 })
  put(scene, new DirectionalLight(0xaebcff, 1.1), 5, 3.5, -6)
  put(scene, new HemisphereLight(0xffffff, 0xb9b9c2, 1.3))

  const FOV = 22, TILT = 0.56, cam = new PerspectiveCamera(FOV, 1, 1, 90), tan = Math.tan((FOV / 2) * (Math.PI / 180))
  /** Closed, the case fills the picture. As the lid lifts the camera steps back and makes room above it; the floor stays put. */
  const frame = (w: number, h: number, lift: number) => {
    cam.aspect = w / h
    const more = Math.min(1, lift * 1.6) // the lid stands tallest mid-swing, so the room is made early
    const dist = Math.max((2.45 + more * 0.35) / (tan * cam.aspect), (1.75 + more * 1.3) / tan)
    const y = 0.72 + lift * (0.5 + (Math.min(dist * tan, 3.05) - 2.4) / Math.cos(TILT)) // capped, or a narrow canvas drops the box too low
    const x = lift * 0.42 // the open lid hangs out behind, which is to the right of the picture
    cam.position.set(x, y + dist * Math.sin(TILT), dist * Math.cos(TILT))
    cam.lookAt(x, y, 0)
    cam.updateProjectionMatrix()
  }

  // ---------- a sideways drag spins it; letting go lets it coast ----------
  let held = false, lastX = 0, drag = 0, coast = 0, drawn = ''
  const down = (e: PointerEvent) => { if (e.button || !e.isPrimary) return; held = true; lastX = e.clientX; coast = 0; cv.setPointerCapture(e.pointerId) }
  const move = (e: PointerEvent) => { if (!held || !e.isPrimary) return; coast = (e.clientX - lastX) * 0.008; drag += coast; lastX = e.clientX }
  const up = (e: PointerEvent) => { if (e.isPrimary) held = false }
  const relit = () => { drawn = '' } // a restored GPU context needs one fresh picture
  cv.addEventListener('pointerdown', down)
  cv.addEventListener('pointermove', move)
  cv.addEventListener('pointerup', up)
  cv.addEventListener('pointercancel', up)
  cv.addEventListener('webglcontextrestored', relit) // added after three's own, so it runs once three has rebuilt its state

  const ease = (t: number) => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k) }
  const swing = { x: 0, z: REST, vx: 0, vz: 0 }
  let last = 0, yaw: number | null = null, sized = ''

  await renderer.compileAsync(scene, cam) // the shaders are built ahead, off the main thread where the browser can, not on the first frame mid-scroll

  return {
    frame(ms: number) {
      const dt = Math.min(0.05, last ? (ms - last) / 1000 : 0.016)
      last = ms
      const w = cv.clientWidth, h = cv.clientHeight
      if (!w || !h) return
      const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(4e6 / (w * h))) // never more than about four million pixels

      // a pause before letting go kills the coast. Once let go it coasts, and as the lid comes up it turns back to face front
      const lift = ease((state.open - 0.3) / 0.7)
      if (held) coast *= 0.7 ** (dt * 60)
      else {
        const home = (Math.round(drag / TAU) * TAU - drag) * Math.min(1, lift * 2) * (1 - Math.exp(-3 * dt))
        drag += coast + Math.sign(home) * Math.min(Math.abs(home), 2.5 * dt) // unhurried, so the shuttlecock is not whipped round
        coast *= 0.93 ** (dt * 60)
      }
      const next = -0.72 + (state.turn - 0.5) * 0.9 + drag
      const turned = yaw === null ? 0 : next - yaw
      yaw = kase.rotation.y = next

      // latches first, then the lid; the sheets rise with it and the light comes up
      for (const l of latches) l.rotation.x = -ease((state.open - 0.04) / 0.26) * 3.05 // flipped up against the lid
      lid.rotation.x = -lift * 1.9
      glow.intensity = lift * 9
      glow.position.set(0, 0.6 - 0.25 * state.out, 0.6 * state.out) // away from the last sheets, or it bleaches them
      // as the certificates leave, the front four sheets lift out one by one; three stay behind
      sheets.forEach((s, i) => {
        const gone = Math.min(1, Math.max(0, state.out * 4 - (6 - i)))
        s.position.y = FOOT + 0.47 + (i % 2) * 0.04 + lift * 0.3 * (i < 3 ? 1 - state.out : 1) + gone * 0.5 // the three that stay settle back on the floor
        s.visible = gone < 1
      })

      // the strap is flung by the turn, pulled back by its weight, and stopped by the side of the case
      if (!still) {
        swing.vx += (-swing.x * 60 - swing.vx * 2.2) * dt - turned * 4
        swing.vz += (-(swing.z - REST) * 60 - swing.vz * 2.2) * dt + Math.abs(turned) * 2.5
        swing.x = Math.min(0.9, Math.max(-0.9, swing.x + swing.vx * dt))
        swing.z = Math.min(1.1, swing.z + swing.vz * dt)
        if (swing.z < REST) { swing.z = REST; swing.vz = Math.abs(swing.vz) * 0.35 }
      }
      hang.rotation.set(swing.x, 0, swing.z)

      // nothing moved since the last picture: keep it
      const now = [w, h, ratio, next.toFixed(4), state.open.toFixed(4), state.out.toFixed(3), +swing.x.toFixed(3), +swing.z.toFixed(3)].join() // as numbers: '-0.000' and '0.000' would count as a change for minutes
      if (now === drawn) return
      drawn = now
      if (ratio !== renderer.getPixelRatio()) renderer.setPixelRatio(ratio)
      if (sized !== `${w}x${h}`) { sized = `${w}x${h}`; renderer.setSize(w, h, false) }
      frame(w, h, lift)
      renderer.render(scene, cam)
    },
    dispose() {
      cv.removeEventListener('pointerdown', down)
      cv.removeEventListener('pointermove', move)
      cv.removeEventListener('pointerup', up)
      cv.removeEventListener('pointercancel', up)
      cv.removeEventListener('webglcontextrestored', relit)
      renderer.dispose()
      // shortcut: meshes and textures are freed with the context, which goes once the canvas has left the page
      setTimeout(() => { if (!cv.isConnected) renderer.forceContextLoss() })
    },
  }
}
