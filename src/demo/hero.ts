import { createStore } from '@/lib/store'
import { sleep, reducedMotion } from '@/lib/motion'
import { say, preload, stop as stopVoice, type LineKey } from '@/lib/voice'
import { track } from '@/lib/analytics'

export type DemoId = 'weather' | 'reply' | 'files' | 'apple'
export type AppId = 'safari' | 'mail' | 'board'
export type Phase = 'idle' | 'listening' | 'transcribing' | 'understanding' | 'working' | 'asking' | 'done' | 'stopped'

export const REQUESTS: { id: DemoId; words: string; app: AppId | 'desktop' }[] = [
  { id: 'weather', words: 'Open Safari and search the weather in Tokyo', app: 'safari' },
  { id: 'reply', words: "Reply to this email saying I'm in", app: 'mail' },
  { id: 'files', words: 'Put the PDFs on my Desktop in a folder called Taxes', app: 'desktop' },
  { id: 'apple', words: 'Draw an apple on the whiteboard', app: 'board' },
]

export const COMMAND = 'mkdir -p ~/Desktop/Taxes && mv -n ~/Desktop/*.pdf ~/Desktop/Taxes/'

type Question = { text: string; detail?: string; mono?: boolean }

export const hero = createStore({
  phase: 'idle' as Phase,
  title: '',
  sub: '',
  mono: false,
  selected: 'weather' as DemoId,
  running: null as DemoId | null,
  front: 'safari' as AppId,
  holding: false,
  question: null as Question | null,
  cursor: { x: 520, y: 300, visible: false, clicks: 0 },
  safari: { typed: '', focused: false, results: false },
  mail: { reply: false, text: '', sent: false },
  files: { folder: false, moved: 0 },
  board: { strokes: 0, progress: 0 },
  autoplay: !reducedMotion(),
  played: [] as DemoId[],
})

const fresh = () => ({
  safari: { typed: '', focused: false, results: false },
  mail: { reply: false, text: '', sent: false },
  files: { folder: false, moved: 0 },
  board: { strokes: 0, progress: 0 },
})

let ctrl: AbortController | null = null
let answer: ((yes: boolean) => void) | null = null
let stageEl: HTMLElement | null = null
/** The stage's own size in pixels; the hero switches it to a one-window layout on phones. */
export const DESIGN = { w: 700, h: 470 }

export function setStage(el: HTMLElement | null) {
  stageEl = el
}

/** The centre of a target inside the stage, in the stage's own (unscaled) pixels. */
function at(target: string, dx = 0.5, dy = 0.5) {
  const el = stageEl?.querySelector<HTMLElement>(`[data-target="${target}"]`)
  if (!stageEl || !el) return null
  const s = stageEl.getBoundingClientRect()
  const r = el.getBoundingClientRect()
  const k = s.width / DESIGN.w || 1
  return { x: (r.left - s.left + r.width * dx) / k, y: (r.top - s.top + r.height * dy) / k }
}

const set = hero.set
const bar = (phase: Phase, title: string, sub = '', mono = false) => set({ phase, title, sub, mono })

async function speak(key: LineKey, signal: AbortSignal, min = 0) {
  const t = performance.now()
  await say(key, { signal })
  const left = min - (performance.now() - t)
  if (left > 0) await sleep(left, signal)
}

async function point(target: string, signal: AbortSignal, ms = 720, dx?: number, dy?: number) {
  const p = at(target, dx, dy)
  if (!p) return
  set((s) => ({ cursor: { ...s.cursor, ...p, visible: true } }))
  await sleep(reducedMotion() ? 80 : ms, signal)
}

async function click(target: string, signal: AbortSignal) {
  await point(target, signal)
  set((s) => ({ cursor: { ...s.cursor, clicks: s.cursor.clicks + 1 } }))
  await sleep(220, signal)
}

async function typeText(text: string, signal: AbortSignal, put: (t: string) => void, cps = 26) {
  if (reducedMotion()) return put(text)
  for (let i = 1; i <= text.length; i++) {
    put(text.slice(0, i))
    await sleep(1000 / cps + (text[i - 1] === ' ' ? 30 : Math.random() * 28), signal)
  }
}

async function ask(q: Question, signal: AbortSignal, line?: LineKey) {
  bar('asking', q.text, q.detail ?? '', q.mono)
  set({ question: q })
  const spoken = line ? say(line, { signal }) : Promise.resolve()
  const auto = hero.get().autoplay
  const yes = await new Promise<boolean>((resolve, reject) => {
    answer = resolve
    signal.addEventListener('abort', () => reject(new DOMException('stopped', 'AbortError')), { once: true })
    // When the demo plays by itself, it answers itself; a visitor answers with the buttons.
    if (auto) setTimeout(() => answer === resolve && resolve(true), 2600)
    // Like the app: no answer in 15 seconds is a no.
    setTimeout(() => answer === resolve && resolve(false), 15000)
  })
  answer = null
  await spoken.catch(() => {})
  set({ question: null })
  return yes
}

export function answerQuestion(yes: boolean) {
  if (answer) track('demo_answer', { answer: yes ? 'confirm' : 'cancel', request: hero.get().running })
  answer?.(yes)
}

const SCRIPTS: Record<DemoId, (s: AbortSignal) => Promise<void>> = {
  async weather(signal) {
    set({ front: 'safari', safari: fresh().safari })
    await point('safari-address', signal, 760)
    bar('working', 'Pressing the address bar', REQUESTS[0].words)
    set((s) => ({ cursor: { ...s.cursor, clicks: s.cursor.clicks + 1 }, safari: { ...s.safari, focused: true } }))
    await sleep(380, signal)
    bar('working', 'Typing “weather in Tokyo”', REQUESTS[0].words)
    await typeText('weather in Tokyo', signal, (t) => set((s) => ({ safari: { ...s.safari, typed: t } })))
    await sleep(240, signal)
    bar('working', 'Pressing Return', REQUESTS[0].words)
    await sleep(420, signal)
    set((s) => ({ safari: { ...s.safari, focused: false, results: true } }))
    await sleep(700, signal)
    set((s) => ({ cursor: { ...s.cursor, visible: false } }))
    bar('done', '9° and clear in Tokyo', REQUESTS[0].words)
    await speak('tokyo', signal, 2400)
  },

  async reply(signal) {
    set({ front: 'mail', mail: fresh().mail })
    bar('working', 'Pressing “Reply”', REQUESTS[1].words)
    await click('mail-reply', signal)
    set((s) => ({ mail: { ...s.mail, reply: true } }))
    await sleep(450, signal)
    bar('working', 'Typing “I’m in.”', REQUESTS[1].words)
    await point('mail-body', signal, 500, 0.12, 0.3)
    await typeText('I’m in. See you Friday.', signal, (t) => set((s) => ({ mail: { ...s.mail, text: t } })))
    await point('mail-send', signal, 650)
    const yes = await ask({ text: 'Send this reply to Maya?', detail: '“I’m in. See you Friday.”' }, signal, 'send-maya')
    if (!yes) {
      set((s) => ({ cursor: { ...s.cursor, visible: false } }))
      bar('done', 'Didn’t send it', 'The reply stays open for you')
      await sleep(2200, signal)
      return
    }
    set((s) => ({ cursor: { ...s.cursor, clicks: s.cursor.clicks + 1 } }))
    await sleep(260, signal)
    set((s) => ({ mail: { ...s.mail, sent: true, reply: false }, cursor: { ...s.cursor, visible: false } }))
    bar('done', 'Sent your reply to Maya', REQUESTS[1].words)
    await speak('sent', signal, 2200)
  },

  async files(signal) {
    set({ files: fresh().files })
    bar('working', 'Fastest way: one Terminal command', COMMAND, true)
    await sleep(1300, signal)
    const yes = await ask({ text: 'Run this command?', detail: COMMAND, mono: true }, signal)
    if (!yes) {
      bar('done', 'Didn’t run it', 'Your Desktop is as it was')
      await sleep(2200, signal)
      return
    }
    bar('working', 'Running the command', COMMAND, true)
    set((s) => ({ files: { ...s.files, folder: true } }))
    await sleep(520, signal)
    for (let i = 1; i <= 3; i++) {
      set((s) => ({ files: { ...s.files, moved: i } }))
      await sleep(reducedMotion() ? 60 : 340, signal)
    }
    await sleep(500, signal)
    bar('done', 'Moved 3 PDFs into Taxes', REQUESTS[2].words)
    await speak('taxes', signal, 2400)
  },

  async apple(signal) {
    set({ front: 'board', board: fresh().board })
    bar('working', 'Drawing 4 strokes', REQUESTS[3].words)
    await point('board-canvas', signal, 700, 0.5, 0.3)
    const strokes = 4
    for (let i = 0; i < strokes; i++) {
      set((s) => ({ board: { ...s.board, strokes: i, progress: 0 } }))
      const dur = reducedMotion() ? 1 : [1300, 1100, 520, 700][i]
      const t0 = performance.now()
      await new Promise<void>((resolve, reject) => {
        const tick = () => {
          if (signal.aborted) return reject(new DOMException('stopped', 'AbortError'))
          const p = Math.min(1, (performance.now() - t0) / dur)
          set((s) => ({ board: { ...s.board, progress: p } }))
          if (p < 1) requestAnimationFrame(tick)
          else resolve()
        }
        requestAnimationFrame(tick)
      })
      set((s) => ({ board: { ...s.board, strokes: i + 1, progress: 0 } }))
      await sleep(140, signal)
    }
    set((s) => ({ cursor: { ...s.cursor, visible: false } }))
    bar('done', 'Drew an apple', REQUESTS[3].words)
    await speak('apple', signal, 2200)
  },
}

/** Where the board's pen is: the Board component reports each stroke's point as it draws. */
export function moveCursorTo(x: number, y: number) {
  set((s) => ({ cursor: { ...s.cursor, x, y, visible: true } }))
}

/** Stops whatever is running. A stop also ends the self-playing demo, unless `keepAutoplay` (the visitor only scrolled away). */
export function stopDemo(spoken = true, { keepAutoplay = false }: { keepAutoplay?: boolean } = {}) {
  ctrl?.abort()
  ctrl = null
  answer = null
  stopVoice()
  set((s) => ({ running: null, question: null, holding: false, autoplay: keepAutoplay && s.autoplay, cursor: { ...s.cursor, visible: false } }))
  if (spoken) {
    track('demo_stopped')
    bar('stopped', 'Stopped', 'Nothing else will happen')
    void say('stopped')
    setTimeout(() => hero.get().phase === 'stopped' && bar('idle', ''), 1800)
  } else {
    bar('idle', '')
  }
}

/** The visitor let go of Control without meaning to talk (another key, a right-click, the tab lost focus). */
export function cancelListening() {
  if (!hero.get().holding) return
  set({ holding: false })
  bar('idle', '')
}

/** Pause and Play for the self-playing demo. Play starts the four requests again from the one shown. */
export function setAutoplay(on: boolean) {
  if (!on) {
    set({ autoplay: false })
    if (hero.get().running) stopDemo(false)
  } else {
    set({ autoplay: true, played: [] })
  }
}

/** The visitor started talking: the bar listens until they let go. */
export function startListening() {
  if (hero.get().running) stopDemo(false)
  set({ holding: true, autoplay: false })
  bar('listening', 'Listening', 'Let go to send')
}

const ACKS: LineKey[] = ['on-it', 'okay-boss', 'got-it', 'sure-thing']
let ack = 0

/** Runs one request from the top: listening (unless the visitor just held the key), then the script. */
export async function run(id: DemoId, opts: { listened?: boolean; auto?: boolean } = {}) {
  ctrl?.abort()
  const c = new AbortController()
  ctrl = c
  const { signal } = c
  const req = REQUESTS.find((r) => r.id === id)!
  if (!opts.auto) track('demo_request', { request: id, how: opts.listened ? 'hold to talk' : 'picked' })
  set({ running: id, selected: id, holding: false, question: null, autoplay: !!opts.auto })
  preload([ACKS[ack % ACKS.length], 'tokyo', 'send-maya', 'sent', 'taxes', 'apple', 'stopped'])
  try {
    if (!opts.listened) {
      bar('listening', 'Listening', 'Let go to send')
      await sleep(reducedMotion() ? 200 : 1300, signal)
    }
    bar('transcribing', 'Transcribing')
    await sleep(reducedMotion() ? 150 : 650, signal)
    const line = ACKS[ack++ % ACKS.length]
    bar('understanding', 'On it', `“${req.words}”`)
    await speak(line, signal, 1100)
    await SCRIPTS[id](signal)
    set((s) => {
      const played = s.played.includes(id) ? s.played : [...s.played, id]
      // After the fourth request the cycle ends, and the button says Play again.
      return { running: null, played, autoplay: s.autoplay && played.length < REQUESTS.length }
    })
  } catch (e) {
    if ((e as Error).name !== 'AbortError') throw e
  } finally {
    if (ctrl === c) ctrl = null
  }
}

/** The order the demo plays itself in, starting after the request just shown. */
export function nextRequest(after: DemoId): DemoId {
  const i = REQUESTS.findIndex((r) => r.id === after)
  return REQUESTS[(i + 1) % REQUESTS.length].id
}
