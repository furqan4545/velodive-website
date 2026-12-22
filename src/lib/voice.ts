import { createStore } from './store'
import { track } from './analytics'

/** VeloDive's real Kokoro voice, pre-recorded with the app's own voice code (velodive-cli speak). */
export type VoiceName = 'female' | 'male'
export type LineKey =
  | 'on-it' | 'okay-boss' | 'got-it' | 'sure-thing' | 'let-me-check' | 'tokyo' | 'send-maya' | 'sent'
  | 'taxes' | 'apple' | 'stronger-ask' | 'stronger-play' | 'stopped' | 'hello'
  | 'file-due' | 'file-which' | 'file-mean' | 'file-from' | 'file-for'

export const LINES: Record<LineKey, string> = {
  'on-it': 'On it.',
  'okay-boss': 'Okay boss, doing it right now.',
  'got-it': 'Got it, on it now.',
  'sure-thing': 'Sure thing, working on it.',
  'let-me-check': 'Let me check.',
  tokyo: 'Tokyo is nine degrees and clear.',
  'send-maya': 'Should I send this reply to Maya?',
  sent: 'Done, it’s sent.',
  taxes: 'Moved three PDFs into Taxes.',
  apple: 'I drew an apple on the whiteboard.',
  'stronger-ask': 'Did you mean Stronger by Kanye West?',
  'stronger-play': 'Playing Stronger by Kanye West.',
  stopped: 'Stopped.',
  'file-due': '$45.80 is due on January 6.',
  'file-which': 'Which one do you mean?',
  'file-mean': 'Did you mean Garage Contract 2026?',
  'file-from': 'It’s from Bluebird Studio in Lisbon.',
  'file-for': 'It’s for the Team plan in December.',
  hello: "Hi, I'm VeloDive. Hold the keys, tell me what you need, and I'll do it on your Mac.",
}

export const soundStore = createStore({ on: true, voice: 'female' as VoiceName, speaking: null as LineKey | null, level: 0 })

let ctx: AudioContext | null = null
/** Browsers allow sound only after the visitor's first click, tap or key press: until then lines stay silent. */
let unlocked = false
if (typeof window !== 'undefined') {
  const unlock = () => {
    unlocked = true
    ensure()
    ;['pointerdown', 'keydown', 'touchend'].forEach((t) => window.removeEventListener(t, unlock, true))
  }
  ;['pointerdown', 'keydown', 'touchend'].forEach((t) => window.addEventListener(t, unlock, { capture: true, passive: true }))
}
let analyser: AnalyserNode | null = null
let current: AudioBufferSourceNode | null = null
const cache = new Map<string, Promise<AudioBuffer>>()
let raf = 0

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    ctx = new AC()
    analyser = ctx.createAnalyser()
    analyser.fftSize = 512
    analyser.connect(ctx.destination)
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

function load(key: LineKey, voice: VoiceName) {
  // Browsers keep a sample for a week: change v whenever the files change (2 = Kokoro).
  const url = `/voice/${key}-${voice}.m4a?v=2`
  if (!cache.has(url)) {
    const c = ensure()
    cache.set(url, fetch(url).then((r) => r.arrayBuffer()).then((b) => c.decodeAudioData(b)))
  }
  return cache.get(url)!
}

export function preload(keys: LineKey[]) {
  if (!ctx || !unlocked) return
  const v = soundStore.get().voice
  keys.forEach((k) => void load(k, v).catch(() => {}))
}

function meter() {
  if (!analyser) return
  const data = new Uint8Array(analyser.fftSize)
  const tick = () => {
    analyser!.getByteTimeDomainData(data)
    let sum = 0
    for (let i = 0; i < data.length; i++) { const v = (data[i] - 128) / 128; sum += v * v }
    soundStore.set({ level: Math.min(1, Math.sqrt(sum / data.length) * 4) })
    raf = requestAnimationFrame(tick)
  }
  cancelAnimationFrame(raf)
  raf = requestAnimationFrame(tick)
}

/** Turns sound on from a click (browsers only allow audio after a gesture). */
export function enableSound(on = true) {
  track('sound_toggled', { on })
  if (on) ensure()
  soundStore.set({ on })
  if (!on) stop()
}

let seq = 0

function halt() {
  try { current?.stop() } catch { /* already stopped */ }
  current = null
  cancelAnimationFrame(raf)
  soundStore.set({ speaking: null, level: 0 })
}

/** Stops the line playing now, and any line still loading. */
export function stop() {
  seq++
  halt()
}

/** Plays a line when sound is on (or when `force`), resolving when it ends; silent otherwise. */
export async function say(key: LineKey, opts: { force?: boolean; voice?: VoiceName; signal?: AbortSignal } = {}) {
  const s = soundStore.get()
  if (!s.on && !opts.force) return
  if (!unlocked) return
  const c = ensure()
  const voice = opts.voice ?? s.voice
  const my = ++seq
  if (opts.force) track('voice_line_played', { line: key, voice })
  let buf: AudioBuffer
  try { buf = await load(key, voice) } catch { return }
  // A newer line or a stop came in while this one loaded: it no longer plays.
  if (my !== seq || opts.signal?.aborted) return
  if (c.state !== 'running') {
    try { await c.resume() } catch { /* not allowed yet */ }
    if ((c.state as AudioContextState) !== 'running') return
  }
  halt()
  const src = c.createBufferSource()
  src.buffer = buf
  src.connect(analyser!)
  current = src
  soundStore.set({ speaking: key })
  meter()
  await new Promise<void>((resolve) => {
    let done = false
    const finish = () => {
      if (done) return
      done = true
      clearTimeout(guard)
      if (current === src) { current = null; cancelAnimationFrame(raf); soundStore.set({ speaking: null, level: 0 }) }
      resolve()
    }
    // If the audio is interrupted (a call, a locked screen), onended may never come: finish anyway.
    const guard = setTimeout(finish, buf.duration * 1000 + 400)
    src.onended = finish
    opts.signal?.addEventListener('abort', () => { try { src.stop() } catch { /* ok */ } finish() }, { once: true })
    src.start()
  })
}
