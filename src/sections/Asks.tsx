import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { GlassButton } from '@/components/liquid-glass'
import { Switch } from '@/components/liquid-glass/controls/Switch'
import { Section } from '@/components/Section'
import { MacWindow } from '@/components/MacWindow'
import { HudPill, type HudPhase } from '@/components/HudPill'
import { Keycap } from '@/components/Keycap'
import { Mark } from '@/components/Mark'
import { Waveform } from '@/components/Waveform'
import { useInView, useReducedMotionPref, reducedMotion, sleep, SPRING_SNAPPY } from '@/lib/motion'
import { say, soundStore, stop as stopVoice, type LineKey } from '@/lib/voice'

/* One scripted demo at a time per panel: a new run (or a stop) aborts the one before. */
function useRunner() {
  const ctrl = useRef<AbortController | null>(null)
  useEffect(() => () => ctrl.current?.abort(), [])
  const cancel = useCallback(() => {
    ctrl.current?.abort()
    ctrl.current = null
  }, [])
  const run = useCallback((fn: (signal: AbortSignal) => Promise<void>) => {
    ctrl.current?.abort()
    const c = new AbortController()
    ctrl.current = c
    fn(c.signal).catch((e) => {
      if (!(e instanceof DOMException && e.name === 'AbortError')) throw e
    })
  }, [])
  return { run, cancel }
}

/* Esc answers “no” to a question on screen; Esc twice within a second stops what is running (as on the Mac). */
function useEsc(enabled: boolean, onEsc: () => void, onDouble: () => void) {
  const last = useRef(0)
  const fns = useRef({ onEsc, onDouble })
  useEffect(() => {
    fns.current = { onEsc, onDouble }
  })
  useEffect(() => {
    if (!enabled) return
    const down = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.repeat) return
      const t = e.target
      if (t instanceof HTMLElement && (t.isContentEditable || /INPUT|TEXTAREA|SELECT/.test(t.tagName))) return
      const now = performance.now()
      if (now - last.current < 1000) fns.current.onDouble()
      else fns.current.onEsc()
      last.current = now
    }
    window.addEventListener('keydown', down)
    return () => window.removeEventListener('keydown', down)
  }, [enabled])
}

/* ---------------- The conversation: an unclear request gets a question ---------------- */

type Msg = { id: number; who: 'you' | 'velo'; text: string; line?: LineKey; music?: boolean }
type ChatStage = 'waiting' | 'talking' | 'asking' | 'yes' | 'no' | 'stopped'

const QUESTION = 'Did you mean Stronger by Kanye West?'
const FINISHED: Msg[] = [
  { id: 1, who: 'you', text: 'Play Stronger.' },
  { id: 2, who: 'velo', text: QUESTION, line: 'stronger-ask' },
]
const STATUS: Record<ChatStage, string> = {
  waiting: 'Hold the keys and say “Play Stronger.”',
  talking: 'Two songs match those words',
  asking: 'It waits for your answer',
  yes: 'It played the one you meant',
  no: 'It asked again instead of guessing',
  stopped: 'Stopped',
}

function Conversation() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, 0.35)
  const rm = useReducedMotionPref()
  const [msgs, setMsgs] = useState<Msg[]>(() => (reducedMotion() ? FINISHED : []))
  const [typing, setTyping] = useState(false)
  const [stage, setStage] = useState<ChatStage>(() => (reducedMotion() ? 'asking' : 'waiting'))
  const [hear, setHear] = useState(false)
  const speaking = soundStore.use((s) => s.speaking)
  const { run, cancel } = useRunner()
  const played = useRef(false)
  const nextId = useRef(10)
  const stageRef = useRef(stage)
  useEffect(() => {
    stageRef.current = stage
  }, [stage])

  const push = (m: Omit<Msg, 'id'>) => setMsgs((l) => [...l, { ...m, id: nextId.current++ }])

  const play = useCallback(
    (audible: boolean) =>
      run(async (signal) => {
        stopVoice()
        setMsgs([])
        setTyping(false)
        setStage('talking')
        await sleep(380, signal)
        push({ who: 'you', text: 'Play Stronger.' })
        await sleep(850, signal)
        setTyping(true)
        await sleep(750, signal)
        setTyping(false)
        push({ who: 'velo', text: QUESTION, line: 'stronger-ask' })
        setStage('asking')
        if (audible) await say('stronger-ask', { force: true, signal })
      }),
    [run],
  )

  const answer = (yes: boolean, audible: boolean) => {
    if (stageRef.current !== 'asking') return
    stageRef.current = yes ? 'yes' : 'no'
    run(async (signal) => {
      stopVoice()
      setStage(yes ? 'yes' : 'no')
      push({ who: 'you', text: yes ? 'Yes.' : 'No.' })
      await sleep(450, signal)
      setTyping(true)
      await sleep(600, signal)
      setTyping(false)
      if (yes) {
        push({ who: 'velo', text: 'Playing Stronger by Kanye West.', line: 'stronger-play', music: true })
        if (audible) await say('stronger-play', { force: true, signal })
      } else {
        push({ who: 'velo', text: 'Okay, which Stronger?' })
      }
    })
  }

  // It plays itself once (silently) when it comes into view, then waits for the visitor.
  useEffect(() => {
    if (!inView || played.current || rm) return
    played.current = true
    play(false)
  }, [inView, rm, play])

  useEsc(
    inView,
    () => answer(false, hear),
    () => {
      if (stageRef.current !== 'talking') return
      cancel()
      stopVoice()
      setTyping(false)
      setStage('stopped')
      push({ who: 'velo', text: 'Stopped.', line: 'stopped' })
      if (hear) void say('stopped', { force: true })
    },
  )

  const onHear = (on: boolean) => {
    setHear(on)
    if (!on) stopVoice()
    else if (stageRef.current === 'asking') void say('stronger-ask', { force: true })
  }

  return (
    <div ref={ref} className="flex flex-col rounded-(--radius-card) bg-white shadow-(--shadow-soft) ring-1 ring-line">
      <div className="flex min-h-14 items-center justify-between gap-3 border-b border-line px-4 sm:px-5">
        <div className="flex items-center gap-2.5">
          <Mark className="h-6 w-auto" />
          <span className="text-[15px] font-semibold text-ink">VeloDive</span>
        </div>
        <span className="[&_label]:py-[11px]"><Switch size="sm" label="Hear it" labelSide="left" checked={hear} onChange={onHear} /></span>
      </div>

      <ol className="flex min-h-[316px] flex-1 flex-col gap-3 px-4 py-5 sm:px-5" aria-label="A spoken request and VeloDive’s answer">
        <AnimatePresence initial={false}>
          {msgs.map((m) => (
            <Bubble key={m.id} m={m} rm={rm} speaking={!!m.line && speaking === m.line} />
          ))}
          {typing && (
            <motion.li
              key="typing"
              className="flex items-end gap-2"
              initial={rm ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.1 } }}
              transition={SPRING_SNAPPY}
              aria-label="VeloDive is answering"
            >
              <Avatar />
              <span className="flex h-10 items-center gap-1 rounded-[20px] rounded-bl-md bg-frost px-4 ring-1 ring-line" aria-hidden>
                {[0, 1, 2].map((i) => (
                  <motion.span
                    key={i}
                    className="size-1.5 rounded-full bg-ink-3"
                    animate={rm ? undefined : { opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 0.9, repeat: 1, delay: i * 0.15 }}
                  />
                ))}
              </span>
            </motion.li>
          )}
          {stage === 'asking' && !typing && (
            <motion.li
              key="answers"
              className="flex flex-wrap justify-end gap-2 pt-1"
              initial={rm ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.12 } }}
              transition={{ ...SPRING_SNAPPY, delay: rm ? 0 : 0.15 }}
            >
              {([true, false] as const).map((yes) => (
                <button
                  key={String(yes)}
                  type="button"
                  onClick={() => {
                    setHear(true)
                    answer(yes, true)
                  }}
                  className="press min-h-11 rounded-full bg-white px-4 text-[15px] font-medium text-deep-2 ring-1 ring-[rgb(35_104_168/0.3)] transition-colors duration-200 hover:bg-mist"
                >
                  Say “{yes ? 'yes' : 'no'}”
                </button>
              ))}
            </motion.li>
          )}
        </AnimatePresence>
      </ol>

      <div className="flex min-h-14 items-center justify-between gap-3 border-t border-line pl-4 pr-2 sm:pl-5">
        <p className="min-w-0 text-[14px] text-ink-2" aria-live="polite">
          {STATUS[stage]}
        </p>
        <button
          type="button"
          onClick={() => {
            setHear(true)
            play(true)
          }}
          className="press flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-3 text-[14px] font-medium text-deep-2 transition-colors duration-200 hover:bg-mist"
        >
          <ReplayGlyph />
          Ask it again
        </button>
      </div>
    </div>
  )
}

function Avatar() {
  return (
    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white shadow-[0_1px_2px_rgb(19_32_58/0.1)] ring-1 ring-line" aria-hidden>
      <Mark className="h-4 w-auto" />
    </span>
  )
}

function Bubble({ m, rm, speaking }: { m: Msg; rm: boolean; speaking: boolean }) {
  const you = m.who === 'you'
  return (
    <motion.li
      className={`flex items-end gap-2 ${you ? 'justify-end' : ''}`}
      style={{ transformOrigin: you ? '100% 100%' : '0% 100%' }}
      initial={rm ? false : { opacity: 0, y: 10, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.14 } }}
      transition={SPRING_SNAPPY}
    >
      {!you && <Avatar />}
      <div className={`max-w-[85%] rounded-[20px] px-4 py-2.5 text-[15px] leading-snug text-ink ${you ? 'rounded-br-md bg-cloud' : 'rounded-bl-md bg-frost ring-1 ring-line'}`}>
        <div className="flex items-center gap-2">
          <span className="sr-only">{you ? 'You said: ' : 'VeloDive said: '}</span>
          {you && <MicGlyph />}
          <span>{m.text}</span>
          {speaking && (
            <span className="inline-flex h-4 shrink-0 [&>div]:h-4">
              <Waveform active={false} bars={6} />
            </span>
          )}
        </div>
        {m.music && (
          <span className="mt-2 flex items-center gap-2.5 rounded-xl bg-white px-2.5 py-2 ring-1 ring-line">
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[linear-gradient(145deg,#72b5ec,#bdb6d3)] text-white" aria-hidden>
              <NoteGlyph />
            </span>
            <span className="min-w-0">
              <span className="block text-[13px] font-semibold leading-tight">Stronger</span>
              <span className="block text-[12px] leading-tight text-ink-2">Kanye West · Music</span>
            </span>
          </span>
        )}
      </div>
    </motion.li>
  )
}

/* ---------------- The safety switches, as in Settings ---------------- */

type Pill = { phase: HudPhase; title: string; sub?: string }
const RISKY_REQUEST = '“Delete the videos in my Trash”'
const QUESTION_PILL: Pill = { phase: 'asking', title: 'Delete 3 videos for good?' }

function RiskyDemo({ inView, rm }: { inView: boolean; rm: boolean }) {
  const [on, setOn] = useState(true)
  const [pill, setPill] = useState<Pill>(() => (reducedMotion() ? QUESTION_PILL : { phase: 'idle', title: 'Waiting for a request' }))
  const [deadline, setDeadline] = useState<number | null>(null)
  const [left, setLeft] = useState(15)
  const { run, cancel } = useRunner()
  const busy = useRef(false)
  const played = useRef(false)

  const start = useCallback(
    (risky: boolean) =>
      run(async (signal) => {
        busy.current = true
        setDeadline(null)
        setPill({ phase: 'listening', title: 'Listening', sub: RISKY_REQUEST })
        await sleep(1300, signal)
        setPill({ phase: 'working', title: 'Opening the Trash', sub: RISKY_REQUEST })
        await sleep(1200, signal)
        setPill({ phase: 'working', title: 'Finding 3 videos', sub: '1 step done' })
        await sleep(1100, signal)
        setPill({ phase: 'working', title: 'Selecting the videos', sub: '2 steps done' })
        await sleep(1100, signal)
        if (risky) {
          setPill(QUESTION_PILL)
          setLeft(15)
          setDeadline(performance.now() + 15000)
          busy.current = false
          return
        }
        setPill({ phase: 'working', title: 'Choosing Delete Immediately', sub: '3 steps done' })
        await sleep(1200, signal)
        setPill({ phase: 'done', title: 'Deleted 3 videos', sub: 'It didn’t ask: the switch is off' })
        busy.current = false
      }),
    [run],
  )

  useEffect(() => {
    if (!inView || played.current || rm) return
    played.current = true
    start(true)
  }, [inView, rm, start])

  // No answer in 15 seconds counts as no.
  useEffect(() => {
    if (deadline == null) return
    const id = setInterval(() => {
      const s = Math.ceil((deadline - performance.now()) / 1000)
      if (s <= 0) {
        setDeadline(null)
        setPill({ phase: 'stopped', title: 'No answer, so it’s a no', sub: 'Nothing was deleted' })
      } else setLeft(s)
    }, 200)
    return () => clearInterval(id)
  }, [deadline])

  const asking = pill.phase === 'asking'
  const reply = (yes: boolean) => {
    if (!asking) return
    setDeadline(null)
    if (!yes) {
      cancel()
      setPill({ phase: 'stopped', title: 'Cancelled', sub: 'Nothing was deleted' })
      return
    }
    run(async (signal) => {
      busy.current = true
      setPill({ phase: 'working', title: 'Deleting 3 videos', sub: 'You said yes' })
      await sleep(1000, signal)
      setPill({ phase: 'done', title: 'Deleted 3 videos', sub: 'Only after you said yes' })
      busy.current = false
    })
  }

  useEsc(
    inView,
    () => reply(false),
    () => {
      if (!busy.current) return
      cancel()
      busy.current = false
      setPill({ phase: 'stopped', title: 'Stopped', sub: 'Esc twice stops anything' })
    },
  )

  const sub = asking ? (deadline != null ? `Counts as no in ${left} s` : 'No answer in 15 s counts as no') : pill.sub

  return (
    <SettingsGroup label="Safety">
      <SwitchRow>
        <Switch
          label="Ask Before Risky Actions"
          description="On: it asks before sending, deleting, buying, posting or running a Terminal command."
          labelSide="left"
          checked={on}
          onChange={(v) => {
            setOn(v)
            start(v)
          }}
        />
      </SwitchRow>
      <DemoArea request={RISKY_REQUEST} onAgain={() => start(on)} againLabel="Ask it to delete again">
        <div className="min-h-[124px]">
          <HudPill
            phase={pill.phase}
            title={pill.title}
            sub={sub}
            actions={
              asking ? (
                <>
                  <GlassButton size="md" material="tinted" className="bg-white text-ink" onClick={() => reply(false)}>
                    Cancel
                  </GlassButton>
                  <GlassButton size="md" material="tinted" className="bg-deep text-white" onClick={() => reply(true)}>
                    Confirm
                  </GlassButton>
                </>
              ) : undefined
            }
          />
        </div>
        <p className="sr-only" aria-live="polite">
          {pill.title}
        </p>
      </DemoArea>
    </SettingsGroup>
  )
}

function VoiceOnlyDemo({ inView, rm }: { inView: boolean; rm: boolean }) {
  const [mine, setMine] = useState(true)
  const [tv, setTv] = useState<'quiet' | 'talking' | 'heard'>(() => (reducedMotion() ? 'heard' : 'quiet'))
  const [pill, setPill] = useState<Pill>(() =>
    reducedMotion() ? { phase: 'ignored', title: 'Ignored: not your voice', sub: 'It only acts on you' } : { phase: 'idle', title: 'Hands-free is on', sub: 'It acts when you pause' },
  )
  const { run, cancel } = useRunner()
  const busy = useRef(false)
  const played = useRef(false)

  const start = useCallback(
    (onlyMine: boolean) =>
      run(async (signal) => {
        busy.current = true
        setTv('talking')
        setPill({ phase: 'listening', title: 'Listening', sub: 'Hands-free is on' })
        await sleep(1700, signal)
        setTv('heard')
        if (onlyMine) {
          setPill({ phase: 'ignored', title: 'Ignored: not your voice', sub: 'It only acts on you' })
          busy.current = false
          return
        }
        setPill({ phase: 'working', title: 'Closing this tab', sub: 'It took the TV for you' })
        await sleep(1100, signal)
        setPill({ phase: 'done', title: 'Closed the tab in Safari', sub: 'It took the TV for you' })
        busy.current = false
      }),
    [run],
  )

  useEffect(() => {
    if (!inView || played.current || rm) return
    played.current = true
    const t = setTimeout(() => start(true), 900)
    return () => clearTimeout(t)
  }, [inView, rm, start])

  useEsc(
    inView,
    () => {},
    () => {
      if (!busy.current) return
      cancel()
      busy.current = false
      setTv('heard')
      setPill({ phase: 'stopped', title: 'Stopped', sub: 'Esc twice stops anything' })
    },
  )

  const struck = mine && tv === 'heard' && pill.phase === 'ignored'

  return (
    <SettingsGroup label="Hands-Free">
      <SwitchRow>
        <Switch
          label="Only Listen to My Voice"
          description="Your voiceprint stays on this Mac."
          labelSide="left"
          checked={mine}
          onChange={(v) => {
            setMine(v)
            start(v)
          }}
        />
      </SwitchRow>
      <div className="space-y-3 px-3 pb-3 pt-3 sm:px-4">
        <div className="flex min-h-11 items-center gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white text-ink-2 ring-1 ring-line" aria-hidden>
            <TvGlyph />
          </span>
          <p className="min-w-0 flex-1 text-[14px] leading-snug">
            <span className="block text-[12px] text-ink-2">A TV in the room</span>
            <span className={`relative inline-block text-[15px] transition-colors duration-300 ${struck ? 'text-ink-2' : 'text-ink'}`}>
              “…close this tab…”
              <motion.span
                aria-hidden
                className="absolute inset-x-0 top-1/2 h-[1.5px] origin-left rounded-full bg-ink-2"
                initial={false}
                animate={{ scaleX: struck ? 1 : 0 }}
                transition={rm ? { duration: 0 } : { type: 'spring', bounce: 0, duration: 0.4 }}
              />
              {struck && <span className="sr-only"> (ignored)</span>}
            </span>
          </p>
          {tv === 'talking' && (
            <span className="shrink-0">
              <Waveform active bars={8} color="var(--color-ink-3)" />
            </span>
          )}
          <AgainButton label="Play the TV again" onClick={() => start(mine)} />
        </div>
        <HudPill phase={pill.phase} title={pill.title} sub={pill.sub} />
        <p className="sr-only" aria-live="polite">
          {pill.title}
        </p>
      </div>
    </SettingsGroup>
  )
}

function SettingsGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <p className="mb-2 px-1 text-[13px] font-semibold text-ink-2">{label}</p>
      <div className="overflow-hidden rounded-2xl bg-frost ring-1 ring-line">{children}</div>
    </div>
  )
}

/* The kit's Switch draws its label beside it; in a Settings row the label leads and the switch trails. */
function SwitchRow({ children }: { children: ReactNode }) {
  return <div className="border-b border-line bg-white px-3 py-3 sm:px-4 [&>div]:flex [&>div]:w-full [&>div]:justify-between [&>div]:gap-4">{children}</div>
}

function DemoArea({ request, onAgain, againLabel, children }: { request: string; onAgain: () => void; againLabel: string; children: ReactNode }) {
  return (
    <div className="space-y-3 px-3 pb-3 pt-3 sm:px-4">
      <div className="flex min-h-11 items-center gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-cloud text-deep-2" aria-hidden>
          <MicGlyph />
        </span>
        <p className="min-w-0 flex-1 text-[14px] leading-snug">
          <span className="block text-[12px] text-ink-2">You said</span>
          <span className="text-[15px] text-ink">{request}</span>
        </p>
        <AgainButton label={againLabel} onClick={onAgain} />
      </div>
      {children}
    </div>
  )
}

function AgainButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="press grid size-11 shrink-0 place-items-center rounded-full text-deep-2 transition-colors duration-200 hover:bg-mist"
    >
      <ReplayGlyph />
    </button>
  )
}

function SafetyWindow() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, 0.35)
  const rm = useReducedMotionPref()
  return (
    <div ref={ref} className="h-full">
      <MacWindow title="Settings" aria-label="VeloDive settings: safety and hands-free" className="h-full" bodyClassName="space-y-5 p-3 sm:p-5">
        <RiskyDemo inView={inView} rm={rm} />
        <VoiceOnlyDemo inView={inView} rm={rm} />
      </MacWindow>
    </div>
  )
}

/* ---------------- The section ---------------- */

export function Asks() {
  return (
    <Section id="asks" ground="snow" title="A question, never a guess" lede="When your words could mean two things, it asks. Risky steps wait for your yes.">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:grid-rows-[auto_1fr] lg:gap-x-8 lg:gap-y-10">
        <div className="lg:col-start-1 lg:row-start-1">
          <Conversation />
        </div>
        <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <SafetyWindow />
        </div>
        <StopRules />
      </div>
    </Section>
  )
}

/* Stopping, and what it never does: the fixed rules, with no AI involved. */
const NEVER: [ReactNode, string][] = [
  ['⌃⌘Q', 'Lock screen'],
  ['⇧⌘Q', 'Log out'],
  ['⌥⌘esc', 'Force Quit'],
  [<PowerGlyph key="p" />, 'Power or eject'],
]

function StopRules() {
  return (
    <div className="grid content-start gap-6 pt-2 text-[16px] leading-relaxed text-ink-2 lg:col-start-1 lg:row-start-2">
      <p>
        <span className="mr-1.5 inline-flex gap-1 align-[0.05em] text-[1.05em]">
          <Keycap k="Escape" label="esc" />
          <Keycap k="Escape" label="esc" />
        </span>
        or say “stop” to stop anything. A held mouse button is always let go.
      </p>
      <div>
        <p>It never presses these, even if you ask:</p>
        <ul className="mt-2.5 flex flex-wrap gap-x-4 gap-y-2" aria-label="Keys VeloDive never presses">
          {NEVER.map(([keys, name]) => (
            <li key={name} className="flex items-center gap-2 text-[14px] text-ink">
              <kbd className="cap">{keys}</kbd>
              {name}
            </li>
          ))}
        </ul>
      </div>
      <p>Its Terminal commands follow fixed rules: no admin rights, nothing sent off your Mac, and changes only inside your home folder. A delete can be for good, so it asks first while Ask Before Risky Actions is on.</p>
    </div>
  )
}

/* ---------------- Glyphs ---------------- */

function MicGlyph() {
  return (
    <svg width="12" height="15" viewBox="0 0 18 22" aria-hidden className="shrink-0 text-deep-2">
      <rect x="5.5" y="1" width="7" height="12.5" rx="3.5" fill="currentColor" />
      <path d="M2 10.5a7 7 0 0 0 14 0M9 17.5V21" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  )
}

function ReplayGlyph() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2.8 8a5.2 5.2 0 1 0 1.6-3.75" />
      <path d="M2.6 2.4v2.9h2.9" />
    </svg>
  )
}

function NoteGlyph() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden fill="currentColor">
      <path d="M13 1.5v9.2a2.3 2.3 0 1 1-1.4-2.1V4.6L6.4 5.8v6.4a2.3 2.3 0 1 1-1.4-2.1V3.2z" />
    </svg>
  )
}

function PowerGlyph() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" aria-label="power key" role="img" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <path d="M8 1.8v6" />
      <path d="M4.6 4.2a5.2 5.2 0 1 0 6.8 0" />
    </svg>
  )
}

function TvGlyph() {
  return (
    <svg width="18" height="16" viewBox="0 0 18 16" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <rect x="1.5" y="2" width="15" height="10" rx="2" />
      <path d="M6 15h6" />
    </svg>
  )
}
