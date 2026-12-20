import { useEffect, useRef } from 'react'

/* The portrait as ~55k points. Scroll drives three numbers:
   burst 0 -> 1: the face breaks up and flies past the camera into a loose field
   back  0 -> 1: the field gathers into the face again, beside the text
   out   0 -> 1: and it blows away */
export type SwarmState = { burst: number; back: number; out: number }
/** Where the face sits, first and when it comes back, in world units (screen height = 2). */
export type Place = (aspect: number) => { face: [number, number]; faceH: number; back: [number, number]; backH: number }

const COLS = 210, ROWS = 262
/** The part of me.jpg that is just him: no projector pattern on the left, no black wall on the right. */
const CROP = [96, 36, 654, 816] as const

const VERT = `
attribute vec2 aP; attribute vec4 aR; attribute float aL;
uniform float uBurst, uBack, uOut, uTime, uAspect, uPitch, uDpr, uFaceH, uBackH, uBackPitch;
uniform vec2 uPtr, uFace, uBackAt;
varying float vL, vA, vMix;
float stagger(float t, float r) { float k = clamp(t * 1.7 - r * 0.7, 0.0, 1.0); return k * k * (3.0 - 2.0 * k); }
mat2 rot(float a) { float s = sin(a), c = cos(a); return mat2(c, -s, s, c); }
void main() {
  float b = stagger(uBurst, aR.x), t = stagger(uBack, aR.y), o = stagger(uOut, aR.z);
  // the face: a flat print that turns a little toward the pointer
  vec3 face = vec3(aP * uFaceH, 0.0);
  face.xz *= rot(uPtr.x * 0.1); face.yz *= rot(-uPtr.y * 0.07);
  face.xy += uFace;
  // the field: a deep box of drifting points, some of them behind the camera
  vec3 field = vec3((aR.x - 0.5) * 3.2 * max(uAspect, 1.0), (aR.y - 0.5) * 3.4, mix(-3.5, 3.4, aR.w));
  field.xy += 0.06 * vec2(sin(uTime * 0.4 + aR.z * 20.0), cos(uTime * 0.33 + aR.w * 20.0));
  vec3 p = mix(face, field, b);
  p.xy *= rot(b * (1.0 - b) * 1.6 * (aR.z - 0.3));
  vec3 again = vec3(aP * uBackH, 0.0);
  again.xz *= rot(uPtr.x * 0.1); again.yz *= rot(-uPtr.y * 0.07);
  again.xy += uBackAt;
  p = mix(p, again, t);
  p += o * vec3((aR.x - 0.5) * 2.0, 1.2 + aR.y * 2.2, (aR.w - 0.3) * 3.0);
  float w = 3.0 - p.z;
  gl_Position = vec4(p.x * 3.0 / uAspect, p.y * 3.0, 0.0, w);
  float persp = 3.0 / max(w, 0.15);
  // blue lives only on the photo's border: dense on the outer row, gone 8 dots in
  float inset = min(${(COLS / ROWS / 2).toFixed(4)} - abs(aP.x), 0.5 - abs(aP.y)) * ${ROWS}.0;
  float blue = step(aR.z, 0.95 * pow(max(0.0, 1.0 - inset / 8.0), 2.2));
  float size = mix(1.9, mix(uPitch, uBackPitch, t) * mix(aL * 1.28, 1.15, blue), max(1.0 - b, t));
  gl_PointSize = min(size * persp, 26.0) * uDpr;
  vL = aL; vMix = blue;
  vA = smoothstep(0.12, 0.7, w) * mix(1.0, 0.5, b * (1.0 - t)) * (1.0 - o);
}`
const FRAG = `
precision mediump float;
varying float vL, vA, vMix;
void main() {
  float a = smoothstep(0.5, 0.38, length(gl_PointCoord - 0.5)) * vA;
  vec3 accent = vec3(0.3, 0.43, 1.0), paper = vec3(0.953, 0.949, 0.933);
  gl_FragColor = vec4(mix(paper * (0.3 + 0.7 * vL), accent, vMix) * a, a);
}`

const rand = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }

const S = 7 // floats per point
let cached: Promise<Float32Array<ArrayBuffer>> | null = null
/** The point data, read from the photo once and shared by every swarm. */
const points = () => (cached ??= (async () => {
  const img = new Image()
  img.src = '/me.jpg'
  await img.decode()
  const c2 = Object.assign(document.createElement('canvas'), { width: COLS, height: ROWS }).getContext('2d')!
  c2.drawImage(img, ...CROP, 0, 0, COLS, ROWS)
  const px = c2.getImageData(0, 0, COLS, ROWS).data
  const data = new Float32Array(COLS * ROWS * S)
  for (let i = 0, o = 0; i < COLS * ROWS; i++) {
    const x = i % COLS, y = (i / COLS) | 0
    if (!x && y % 24 === 23) await new Promise(r => setTimeout(r)) // in small bites, so a phone stays responsive
    const l = (px[i * 4] * 0.45 + px[i * 4 + 1] * 0.4 + px[i * 4 + 2] * 0.15) / 255
    data[o++] = (x + (y % 2) * 0.5) / ROWS - COLS / ROWS / 2 // every other row is offset half a cell, like a print screen
    data[o++] = 0.5 - y / ROWS
    data[o++] = rand(i + 0.5); data[o++] = rand(i + 0.6); data[o++] = rand(i + 0.7); data[o++] = rand(i + 0.8)
    data[o++] = Math.min(1, Math.pow(Math.max(0, l - 0.02) * 2.1, 0.72))
  }
  return data
})())

export function Swarm({ state, place }: { state: SwarmState; place: Place }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cv = ref.current!
    let gl: WebGLRenderingContext | null = null
    let raf = 0, dead = false, seen = false, booted = false
    let draw: FrameRequestCallback | null = null
    const ptr = [0, 0], cur = [0, 0]
    const onPtr = (e: PointerEvent) => { ptr[0] = e.clientX / innerWidth * 2 - 1; ptr[1] = 1 - e.clientY / innerHeight * 2 }
    const play = () => { cancelAnimationFrame(raf); if (seen && draw) raf = requestAnimationFrame(draw) }
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !booted) { booted = true; boot() } play() }, { rootMargin: '60%' })

    // started on first approach, so a page opened elsewhere pays nothing for it
    const boot = () => points().then(async data => {
      if (dead) return
      const ctx = cv.getContext('webgl', { alpha: true, antialias: false })
      if (!ctx) return // the plain photo underneath stays visible
      gl = ctx
      const pr = ctx.createProgram()!
      for (const [type, src] of [[ctx.VERTEX_SHADER, VERT], [ctx.FRAGMENT_SHADER, FRAG]] as const) {
        const s = ctx.createShader(type)!
        ctx.shaderSource(s, src); ctx.compileShader(s); ctx.attachShader(pr, s)
      }
      ctx.linkProgram(pr)
      // asking for the result too early blocks the page until the driver is done compiling
      const par = ctx.getExtension('KHR_parallel_shader_compile')
      while (par && !dead && !ctx.isContextLost() && !ctx.getProgramParameter(pr, par.COMPLETION_STATUS_KHR)) await new Promise(r => setTimeout(r, 30))
      if (dead) return
      if (!ctx.getProgramParameter(pr, ctx.LINK_STATUS)) { console.error('swarm shader', ctx.getProgramInfoLog(pr)); return }
      ctx.useProgram(pr)
      ctx.bindBuffer(ctx.ARRAY_BUFFER, ctx.createBuffer())
      ctx.bufferData(ctx.ARRAY_BUFFER, data, ctx.STATIC_DRAW)
      let at = 0
      for (const [name, size] of [['aP', 2], ['aR', 4], ['aL', 1]] as const) {
        const loc = ctx.getAttribLocation(pr, name)
        ctx.enableVertexAttribArray(loc)
        ctx.vertexAttribPointer(loc, size, ctx.FLOAT, false, S * 4, at * 4)
        at += size
      }
      ctx.enable(ctx.BLEND); ctx.blendFunc(ctx.ONE, ctx.ONE_MINUS_SRC_ALPHA)
      const locs: Record<string, WebGLUniformLocation | null> = {}
      const loc = (k: string) => (locs[k] ??= ctx.getUniformLocation(pr, k))
      const f = (k: string, v: number) => ctx.uniform1f(loc(k), v)
      const v2 = (k: string, v: number[]) => ctx.uniform2f(loc(k), v[0], v[1])
      draw = ms => {
        if (dead || !seen) return
        raf = requestAnimationFrame(draw!)
        const w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(devicePixelRatio, 2)
        const W = Math.round(w * dpr), H = Math.round(h * dpr)
        if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; ctx.viewport(0, 0, W, H) }
        cur[0] += (ptr[0] - cur[0]) * 0.06; cur[1] += (ptr[1] - cur[1]) * 0.06
        const spot = place(w / h)
        f('uBurst', state.burst); f('uBack', state.back); f('uOut', state.out)
        f('uTime', ms / 1000); f('uAspect', w / h); f('uDpr', dpr)
        f('uPitch', (h * spot.faceH) / 2 / ROWS); f('uFaceH', spot.faceH); f('uBackH', spot.backH); f('uBackPitch', (h * spot.backH) / 2 / ROWS)
        v2('uPtr', cur); v2('uFace', spot.face); v2('uBackAt', spot.back)
        ctx.clear(ctx.COLOR_BUFFER_BIT)
        ctx.drawArrays(ctx.POINTS, 0, COLS * ROWS)
      }
      cv.parentElement!.dataset.swarm = 'on' // hides the plain photo
      play()
    }).catch(() => {}) // no photo data: the plain photo stays
    io.observe(cv)
    addEventListener('pointermove', onPtr, { passive: true })
    return () => { dead = true; cancelAnimationFrame(raf); io.disconnect(); removeEventListener('pointermove', onPtr)
      // free the GPU context once the canvas has really left the page (StrictMode remounts the same one)
      setTimeout(() => { if (!cv.isConnected) gl?.getExtension('WEBGL_lose_context')?.loseContext() }) }
  }, [state, place])
  return <canvas ref={ref} className="swarm" aria-hidden="true" />
}
