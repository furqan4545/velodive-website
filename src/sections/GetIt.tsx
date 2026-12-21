import { useEffect, useRef, useState, type ReactNode } from 'react'
import { motion } from 'motion/react'
import { Section } from '@/components/Section'
import { MacWindow } from '@/components/MacWindow'
import { Keycap } from '@/components/Keycap'
import { HudPill, type HudPhase } from '@/components/HudPill'
import { GlassActionButton, GlassButton } from '@/components/liquid-glass'
import { useInView, useReducedMotionPref, sleep } from '@/lib/motion'
import { isTouch } from '@/lib/keys'
import { say } from '@/lib/voice'
import { DMG, useRelease } from '@/lib/release'
import { track } from '@/lib/analytics'

/* ---------- The three steps, as the README writes them ---------- */

type Line = { note?: string; cmd?: string }
const STEPS: Line[] = [
  { note: '# 1. Apple’s command line tools (once)' },
  { cmd: 'xcode-select --install' },
  { note: '# 2. Get the code and build it (about a minute)' },
  { cmd: 'git clone https://github.com/furqan4545/VeloDive && cd VeloDive' },
  { cmd: 'scripts/build.sh' },
  { note: '# 3. Open the app' },
  { cmd: 'open build/VeloDive.app' },
  { note: '# 4. Optional: the brain on your Mac (19.2 GB)' },
  { cmd: 'scripts/glimmer/build-llama.sh && scripts/glimmer/download.sh' },
]
// Step 1 opens Apple’s installer and returns at once, so the copy button skips it: run it first.
const COMMANDS = ['git clone https://github.com/furqan4545/VeloDive && cd VeloDive', 'scripts/build.sh', 'open build/VeloDive.app'].join('\n')

/* Each line takes "units": a note appears in one, a command types one letter per unit. */
const UNITS = STEPS.map((l) => (l.cmd ? l.cmd.length : 1))
const STARTS = UNITS.map((_, i) => UNITS.slice(0, i).reduce((a, b) => a + b, 0))
const TOTAL = UNITS.reduce((a, b) => a + b, 0)

/** How long to wait before unit `p` shows: a beat before a note, a pause as Return is pressed, quick letters. */
function delayBefore(p: number) {
  const i = STARTS.findLastIndex((s) => s <= p)
  const line = STEPS[i]
  if (line.note) return p === 0 ? 300 : 340
  if (p === STARTS[i]) return 300
  return 14 + ((p * 7) % 5) * 5
}

function copyCommands(): Promise<void> {
  const legacy = () =>
    new Promise<void>((resolve, reject) => {
      const ta = document.createElement('textarea')
      ta.value = COMMANDS
      ta.setAttribute('readonly', '')
      ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0'
      document.body.appendChild(ta)
      ta.select()
      const ok = document.execCommand('copy')
      ta.remove()
      if (ok) resolve()
      else reject(new Error('copy failed'))
    })
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(COMMANDS).catch(legacy)
  return legacy()
}

/** A dark Terminal window that types the three steps once it is in view. A click finishes it at once. */
function Terminal({ onDone, narrow }: { onDone: () => void; narrow: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, 0.35)
  const rm = useReducedMotionPref()
  const [p, setP] = useState(0)
  const shown = rm ? TOTAL : p
  const done = shown >= TOTAL

  useEffect(() => {
    if (!inView || rm || p >= TOTAL) return
    const t = setTimeout(() => setP((v) => v + 1), delayBefore(p))
    return () => clearTimeout(t)
  }, [inView, rm, p])

  const doneRef = useRef(false)
  useEffect(() => {
    if (done && !doneRef.current) {
      doneRef.current = true
      onDone()
    }
  }, [done, onDone])

  const finish = () => setP(TOTAL)
  // The line the caret sits on: the one being typed, or the last one when all are in.
  const current = done ? STEPS.length - 1 : STARTS.findLastIndex((s) => s <= Math.max(0, shown - 1))

  return (
    <div ref={ref} onPointerDown={finish}>
      <MacWindow dark title="Terminal" aria-label="Terminal with the commands that build VeloDive" className="w-full">
        <div className="px-4 pb-2 pt-4 font-mono text-[12.5px] leading-[1.75] sm:px-5 sm:text-[13px]">
          {STEPS.map((l, i) => {
            const start = STARTS[i]
            const n = Math.max(0, Math.min(UNITS[i], shown - start))
            const reached = n > 0
            if (l.note)
              return (
                <p key={i} className={`text-white/55 transition-opacity duration-300 ${reached ? 'opacity-100' : 'opacity-0'} ${i > 0 ? 'mt-2.5' : ''}`}>
                  {l.note}
                </p>
              )
            const text = l.cmd!
            const caretHere = i === current && (done || reached)
            return (
              <p key={i} className={`flex gap-2.5 [overflow-wrap:anywhere] ${reached ? '' : 'opacity-0'}`}>
                <span className="select-none text-ice" aria-hidden>%</span>
                <span className="min-w-0 text-white/92">
                  {text.slice(0, n)}
                  {caretHere && (
                    <span className="relative" aria-hidden>
                      <span className="absolute left-[1px] top-[0.2em] h-[1.15em] w-[0.55em] animate-[vd-caret_1.1s_steps(1)_infinite] bg-white/70" />
                    </span>
                  )}
                  <span className="text-transparent">{text.slice(n)}</span>
                </span>
              </p>
            )
          })}
        </div>
        <div className="flex items-center justify-end gap-3 px-4 pb-4 pt-2 sm:justify-between sm:px-5">
          <p className="hidden text-[13px] text-white/60 sm:block">Copies steps 2 and 3. Run step 1 first.</p>
          <GlassActionButton
            size={narrow ? 'sm' : 'md'}
            material="tinted"
            className="bg-white text-ink"
            pendingLabel="Copying"
            successLabel="Copied"
            errorLabel="Couldn’t copy, try again"
            resetAfter={2400}
            icon={<CopyGlyph />}
            onAction={() => {
              finish()
              return copyCommands()
            }}
          >
            Copy the commands
          </GlassActionButton>
        </div>
      </MacWindow>
    </div>
  )
}

/* ---------- The keys, answering the visitor's real keyboard ---------- */

type KeyId = 'talk' | 'type' | 'hands' | 'stop'
type Mode = 'idle' | 'talk' | 'type' | 'handsOn' | 'handsOff' | 'esc1' | 'stop'

const CHIPS: { id: KeyId; label: string; caps: { k: string; label?: string; code?: string }[] }[] = [
  { id: 'talk', label: 'Hold to talk', caps: [{ k: 'fn', label: 'fn' }, { k: 'Control' }] },
  { id: 'type', label: 'Type a command', caps: [{ k: 'Control' }, { k: 'Alt' }, { k: 'k', label: 'K', code: 'KeyK' }] },
  { id: 'hands', label: 'Hands-free', caps: [{ k: 'Control' }, { k: 'Alt' }, { k: 'h', label: 'H', code: 'KeyH' }] },
  { id: 'stop', label: 'Stop', caps: [{ k: 'Escape', label: 'esc' }, { k: 'Escape', label: 'esc' }] },
]

const CHIP_OF: Record<Mode, KeyId | null> = { idle: null, talk: 'talk', type: 'type', handsOn: 'hands', handsOff: 'hands', esc1: 'stop', stop: 'stop' }

function view(mode: Mode, touch: boolean): { phase: HudPhase; title: string; sub?: string; mono?: boolean } {
  switch (mode) {
    case 'talk':
      return { phase: 'listening', title: 'Listening', sub: 'Let go of fn + ⌃ to send' }
    case 'type':
      return { phase: 'idle', title: 'Type a command', sub: 'open youtube.com and search for lofi', mono: true }
    case 'handsOn':
      return { phase: 'listening', title: 'Hands-free on', sub: 'The mic stays on. It acts when you pause.' }
    case 'handsOff':
      return { phase: 'idle', title: 'Hands-free off' }
    case 'esc1':
      return { phase: 'idle', title: 'Press esc again to stop' }
    case 'stop':
      return { phase: 'stopped', title: 'Stopped', sub: 'Esc twice, say “stop”, or press Stop' }
    default:
      return { phase: 'idle', title: 'Try the keys here', sub: touch ? 'Tap a key to see what it does' : 'Here, hold control, or press ⌃⌥K' }
  }
}

function KeysStrip({ ready }: { ready: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const near = useInView(ref, 0.15)
  const seen = useInView(ref, 0.35)
  const rm = useReducedMotionPref()
  const [touch, setTouch] = useState(false)
  const [mode, setMode] = useState<Mode>('idle')
  const [sim, setSim] = useState<{ id: KeyId; caps: boolean[] } | null>(null)
  const [codes, setCodes] = useState<Set<string>>(() => new Set())
  const [handed, setHanded] = useState(false)
  const [played, setPlayed] = useState(false)
  const [live, setLive] = useState('')
  const hands = useRef(false)
  const lastEsc = useRef(0)
  const simTimer = useRef(0)

  useEffect(() => setTouch(isTouch()), [])

  const press = (id: KeyId, caps: boolean[], ms = 300) => {
    clearTimeout(simTimer.current)
    setSim({ id, caps })
    simTimer.current = window.setTimeout(() => setSim(null), ms)
  }

  // What the visitor does: a real key or a tap. It ends the demo and is read out.
  const act = (next: Mode) => {
    setHanded(true)
    setMode(next)
    const v = view(next, touch)
    setLive(next === 'idle' ? '' : `${v.title}. ${v.sub ?? ''}`)
    if (next === 'stop') void say('stopped')
  }

  // Back to rest after a moment (talking rests when the key is let go).
  useEffect(() => {
    if (mode === 'idle' || mode === 'talk') return
    const t = setTimeout(() => setMode('idle'), mode === 'esc1' ? 1000 : 2800)
    return () => clearTimeout(t)
  }, [mode])

  // The real keyboard, while the section is on screen.
  useEffect(() => {
    if (!near) return
    const typing = (t: EventTarget | null) => t instanceof HTMLElement && (t.isContentEditable || /INPUT|TEXTAREA|SELECT/.test(t.tagName))
    const down = (e: KeyboardEvent) => {
      if (typing(e.target)) return
      setCodes((s) => new Set(s).add(e.code))
      if (e.repeat) return
      if (e.key === 'Control' && !e.altKey && !e.metaKey && !e.shiftKey) act('talk')
      else if (e.key === 'Alt' && e.ctrlKey) setMode((m) => (m === 'talk' ? 'idle' : m))
      else if (e.code === 'KeyK' && e.ctrlKey && e.altKey) act('type')
      else if (e.code === 'KeyH' && e.ctrlKey && e.altKey) {
        hands.current = !hands.current
        act(hands.current ? 'handsOn' : 'handsOff')
      } else if (e.key === 'Escape') {
        const now = performance.now()
        act(now - lastEsc.current < 1000 ? 'stop' : 'esc1')
        lastEsc.current = now
      }
    }
    const up = (e: KeyboardEvent) => {
      setCodes((s) => {
        const n = new Set(s)
        n.delete(e.code)
        return n
      })
      if (e.key === 'Control') setMode((m) => (m === 'talk' ? 'idle' : m))
    }
    const blur = () => {
      setCodes(new Set())
      setMode((m) => (m === 'talk' ? 'idle' : m))
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', blur)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', blur)
    }
  }, [near, touch])

  // Once the commands are typed, the keys show what they do, one by one, a single time.
  useEffect(() => {
    if (!ready || !seen || handed || played || rm) return
    const ac = new AbortController()
    const s = ac.signal
    ;(async () => {
      await sleep(700, s)
      setSim({ id: 'talk', caps: [true, true] })
      setMode('talk')
      await sleep(1800, s)
      setSim(null)
      setMode('idle')
      await sleep(500, s)
      setSim({ id: 'type', caps: [true, true, true] })
      setMode('type')
      await sleep(320, s)
      setSim(null)
      await sleep(1600, s)
      setSim({ id: 'hands', caps: [true, true, true] })
      setMode('handsOn')
      await sleep(320, s)
      setSim(null)
      await sleep(1600, s)
      setSim({ id: 'stop', caps: [true, false] })
      setMode('esc1')
      await sleep(240, s)
      setSim(null)
      await sleep(180, s)
      setSim({ id: 'stop', caps: [false, true] })
      setMode('stop')
      await sleep(280, s)
      setSim(null)
      await sleep(1700, s)
      setMode('idle')
      setPlayed(true)
    })().catch(() => {})
    return () => {
      ac.abort()
      setSim(null)
      // A demo cut short never leaves the bar listening.
      setMode((m) => (m === 'talk' ? 'idle' : m))
    }
  }, [ready, seen, handed, played, rm])

  const v = view(mode, touch)
  const activeChip = CHIP_OF[mode]

  const capDown = (id: KeyId, j: number, code?: string) => {
    if (sim?.id === id && sim.caps[j]) return true
    if (id === 'talk' && j === 0 && mode === 'talk') return true // fn can't reach a web page: it follows ⌃
    if (code && codes.has(code)) return true
    return false
  }

  // Talk is press and hold, like the real key; the others are one press.
  const talkDown = () => {
    act('talk')
    setSim({ id: 'talk', caps: [true, true] })
  }
  const talkUp = () => {
    setSim(null)
    setMode((m) => (m === 'talk' ? 'idle' : m))
  }
  const tap = (id: KeyId) => {
    if (id === 'type') {
      press('type', [true, true, true])
      act('type')
    } else if (id === 'hands') {
      hands.current = !hands.current
      press('hands', [true, true, true])
      act(hands.current ? 'handsOn' : 'handsOff')
    } else if (id === 'stop') {
      press('stop', [true, true], 360)
      act('stop')
    }
  }

  return (
    <div ref={ref} className="mt-5 grid grid-cols-1 gap-3 lg:mt-6 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)] lg:items-center lg:gap-4">
      <HudPill phase={v.phase} title={v.title} sub={v.sub} mono={v.mono} />
      <p className="sr-only" aria-live="polite">
        {live}
      </p>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4" aria-label="VeloDive’s keys">
        {CHIPS.map((c) => {
          const on = activeChip === c.id
          const talk = c.id === 'talk'
          return (
            <li key={c.id} className="min-w-0">
              <button
                type="button"
                aria-pressed={c.id === 'hands' ? hands.current : undefined}
                aria-label={talk ? 'Hold to talk: fn and Control' : c.id === 'type' ? 'Type a command: Control Option K' : c.id === 'hands' ? 'Hands-free: Control Option H' : 'Stop: Escape twice'}
                onPointerDown={
                  talk
                    ? (e) => {
                        if (e.button !== 0) return
                        e.currentTarget.setPointerCapture(e.pointerId)
                        talkDown()
                      }
                    : undefined
                }
                onPointerUp={talk ? talkUp : undefined}
                onPointerCancel={talk ? talkUp : undefined}
                onKeyDown={
                  talk
                    ? (e) => {
                        if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
                          e.preventDefault()
                          talkDown()
                        }
                      }
                    : undefined
                }
                onKeyUp={talk ? (e) => (e.key === ' ' || e.key === 'Enter') && talkUp() : undefined}
                onClick={talk ? undefined : () => tap(c.id)}
                className={`press flex min-h-[88px] w-full touch-manipulation select-none flex-col items-start justify-between gap-3 rounded-[18px] px-4 py-3.5 text-left ring-1 transition-[background-color,box-shadow] duration-200 ${
                  talk ? 'touch-none' : ''
                } ${on ? 'bg-mist shadow-(--shadow-soft) ring-[rgb(35_104_168/0.28)]' : 'bg-white ring-line hover:shadow-(--shadow-soft)'}`}
              >
                <span className="flex items-center gap-1.5 text-[17px]" aria-hidden>
                  {c.caps.map((k, j) => (
                    <Keycap key={j} k={k.k} label={k.label} down={capDown(c.id, j, k.code)} />
                  ))}
                </span>
                <span className="text-[14px] font-medium leading-tight text-ink">{c.label}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/* ---------- The section ---------- */

/** True on the narrowest phones (under 360 px), where the large button no longer fits its card. */
function useNarrow() {
  const [narrow, setNarrow] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 359px)')
    const on = () => setNarrow(mq.matches)
    on()
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return narrow
}

export function GetIt() {
  const rel = useRelease()
  const [typed, setTyped] = useState(false)
  const narrow = useNarrow()
  return (
    <Section
      id="get"
      ground="snow"
      title="Get VeloDive"
      lede="Download it, open it, and the setup window walks you through the rest. Or build it yourself from the code."
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 rounded-(--radius-card) bg-white p-5 shadow-(--shadow-soft) ring-1 ring-line sm:p-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-12 lg:p-10">
        <div className="min-w-0">
          <motion.img
            src="/app-icon-512.webp"
            alt="VeloDive app icon"
            width={96}
            height={96}
            className="size-24 drop-shadow-[0_10px_18px_rgb(42_58_85/0.18)]"
            animate={typed ? { y: [0, -16, 0, -7, 0] } : { y: 0 }}
            transition={{ duration: 0.95, times: [0, 0.28, 0.55, 0.75, 1], ease: 'easeOut' }}
          />
          <h3 className="h3 mt-6 text-ink" style={{ fontSize: '1.75rem' }}>
            VeloDive for Mac
          </h3>
          <p className="mt-1.5 text-[17px] text-ink-2">Free and open source, MIT licence</p>
          <p className="num mt-3 text-[14px] font-medium text-ink-2">
            Version {rel.version} · {rel.sizeMB} MB · macOS 10.15 or later · Apple silicon and Intel
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
            <GlassButton asChild size={narrow ? 'md' : 'lg'} material="tinted" className="bg-deep text-white max-sm:w-full" icon={<DownloadGlyph />}>
              <a href={DMG} onClick={() => track('download_clicked', { where: 'get section', version: rel.version })}>Download for Mac</a>
            </GlassButton>
            <a href={rel.notes} target="_blank" rel="noopener" className="link inline-flex min-h-11 items-center gap-1.5 text-[15px] font-medium">
              <span className="size-4 text-ink"><GitHubGlyph /></span>
              Release notes
            </a>
          </div>
          <p className="mt-4 max-w-[30em] text-[14px] leading-relaxed text-ink-2">
            Open the disk image and drag VeloDive to Applications. Signed and notarized by Apple. The brain on your Mac is a separate 19.2 GB download, or use your ChatGPT plan or a key.
          </p>
        </div>
        <Terminal narrow={narrow} onDone={() => setTyped(true)} />
      </div>
      <KeysStrip ready={typed} />
    </Section>
  )
}

function Glyph({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden fill="currentColor">
      {children}
    </svg>
  )
}

function DownloadGlyph() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 2.5v8M4.5 7.5 8 11l3.5-3.5M3 13.5h10" />
    </svg>
  )
}

function GitHubGlyph() {
  return (
    <Glyph>
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z" />
    </Glyph>
  )
}

function CopyGlyph() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
      <rect x="5.2" y="5.2" width="8.3" height="8.3" rx="2" />
      <path d="M10.8 3.4V3.2a1.7 1.7 0 0 0-1.7-1.7H3.2A1.7 1.7 0 0 0 1.5 3.2v5.9a1.7 1.7 0 0 0 1.7 1.7h.2" strokeLinecap="round" />
    </svg>
  )
}
