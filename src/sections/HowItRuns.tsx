import { useCallback, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import { VolumeHighIcon } from '@hugeicons/core-free-icons'
import { Section } from '@/components/Section'
import { MacWindow } from '@/components/MacWindow'
import { AppVideo, type AppVideoHandle } from '@/components/AppVideo'
import { Waveform } from '@/components/Waveform'
import { MarkGlyph } from '@/components/Mark'
import { GlassButton } from '@/components/liquid-glass'
import { SPRING } from '@/lib/motion'
import { say } from '@/lib/voice'

/* The four stages of a request, mapped onto the real bar recording (hud.mp4, 8.75 s).
   `at` is where a stage takes over (the middle of the recording's cross-fade), `seek` a frame
   where its first screen is fully shown. */
type Stage = { name: string; at: number; seek: number; line: string; stat?: { value: string; note: string } }

const LENGTH = 8.75
const STAGES: Stage[] = [
  { name: 'Hear', at: 0, seek: 0.04, line: 'Your words become text, right on your Mac.', stat: { value: '40 ms', note: 'for a 5 s sentence' } },
  {
    name: 'Understand',
    at: 3.0,
    seek: 3.2,
    line: 'It works out what you meant from your words, its memory and the screen. Unclear? It asks. Clear? It says “On it” in 0.1 s.',
    stat: { value: '13–20 s', note: 'to understand' },
  },
  {
    name: 'Act, check, repeat',
    at: 4.33,
    seek: 4.5,
    line: 'A fresh look at the screen every step, then the fastest sure way: a Terminal command, a shortcut, a button, a click last. Then it reads back what happened.',
  },
  { name: 'Done', at: 7.17, seek: 7.36, line: 'Only when the screen shows the job is done. Then it says what it did.' },
]

const stageAt = (t: number) => {
  let i = 0
  STAGES.forEach((s, n) => { if (t >= s.at) i = n })
  return i
}

export function HowItRuns() {
  const video = useRef<AppVideoHandle>(null)
  const bars = useRef<(HTMLSpanElement | null)[]>([])
  const activeRef = useRef(0)
  const [active, setActive] = useState(0)
  const [said, setSaid] = useState('')

  // Stable on purpose: AppVideo re-binds its frame loop whenever this callback changes.
  const onTime = useCallback((t: number) => {
    const i = stageAt(t)
    if (i !== activeRef.current) {
      activeRef.current = i
      setActive(i)
    }
    const from = STAGES[i].at
    const to = STAGES[i + 1]?.at ?? LENGTH
    const p = Math.min(1, Math.max(0, (t - from) / (to - from)))
    bars.current.forEach((b, n) => {
      if (b) b.style.transform = `scaleX(${n === i ? p.toFixed(4) : 0})`
    })
  }, [])

  const pick = (i: number) => {
    const el = video.current?.el
    // The recording loads lazily; a pick before it has played (or under Reduce Motion) fetches it first.
    if (el && el.preload === 'none') el.preload = 'auto'
    video.current?.seek(STAGES[i].seek)
    setSaid(`Showing ${STAGES[i].name}`)
  }

  return (
    <Section
      id="how"
      ground="snow"
      title="How a request runs"
      lede="Four steps for anything the AI handles. Pick one to see it on the real bar."
    >
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)] lg:gap-14">
        <Desktop active={active}>
          <MacWindow dark bodyClassName="overflow-hidden" aria-label="VeloDive’s bar, recorded on a Mac">
            <AppVideo
              ref={video}
              name="hud"
              label="VeloDive’s bar going from Listening to Planning, Pressing, a step list, then Done"
              onTime={onTime}
              className="max-sm:pb-14"
            />
          </MacWindow>
        </Desktop>

        <div>
          <ol className="relative flex flex-col gap-1" aria-label="The four steps of a request">
            {STAGES.map((s, i) => (
              <StageRow
                key={s.name}
                stage={s}
                n={i + 1}
                state={i < active ? 'done' : i === active ? 'now' : 'next'}
                onPick={() => pick(i)}
                barRef={(el) => { bars.current[i] = el }}
              />
            ))}
          </ol>
          <p className="mt-6 max-w-[34em] text-pretty pl-[64px] text-[15px] leading-relaxed text-ink-2 sm:pl-[68px]">
            Times on an M5 Pro with Muse Glimmer 1.5: understanding takes <span className="whitespace-nowrap">13–20 s</span> and each AI step{' '}
            <span className="whitespace-nowrap">20–40 s</span>. A smaller model is faster.
          </p>
          <p className="sr-only" aria-live="polite">{said}</p>
        </div>
      </div>
    </Section>
  )
}

function StageRow({ stage, n, state, onPick, barRef }: {
  stage: Stage
  n: number
  state: 'done' | 'now' | 'next'
  onPick: () => void
  barRef: (el: HTMLSpanElement | null) => void
}) {
  const now = state === 'now'
  return (
    <li>
      <button
        type="button"
        onClick={onPick}
        aria-current={now ? 'step' : undefined}
        className="press group relative isolate grid w-full grid-cols-[32px_minmax(0,1fr)] gap-x-5 rounded-[20px] px-3 py-4 text-left focus-visible:rounded-[20px] sm:px-4"
      >
        {now && (
          <motion.span
            layoutId="how-stage"
            className="absolute inset-0 -z-10 rounded-[20px] bg-white shadow-(--shadow-soft) ring-1 ring-[rgb(19_32_58/0.06)]"
            transition={SPRING}
            aria-hidden
          />
        )}
        <span className="absolute inset-0 -z-20 rounded-[20px] transition-colors duration-200 group-hover:bg-[rgb(19_32_58/0.035)]" aria-hidden />
        <StepMark n={n} state={state} />
        <span className="min-w-0">
          <span className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <span className={`font-display text-[19px] font-semibold tracking-[-0.012em] [font-stretch:104%] transition-colors duration-200 ${now ? 'text-ink' : 'text-ink/85'}`}>
              {stage.name}
            </span>
            {stage.stat && (
              <span className="flex items-baseline gap-2 whitespace-nowrap">
                <span className="text-[13px] text-ink-2">{stage.stat.note}</span>
                <span className="num font-display text-[26px] font-semibold leading-none tracking-[-0.03em] text-ink [font-stretch:108%]">{stage.stat.value}</span>
              </span>
            )}
          </span>
          <span className="mt-1.5 block text-pretty text-[15px] leading-snug text-ink-2">{stage.line}</span>
        </span>
        <span
          className={`pointer-events-none absolute inset-x-5 bottom-0 h-[2px] overflow-hidden rounded-full bg-[rgb(19_32_58/0.07)] transition-opacity duration-200 ${now ? 'opacity-100' : 'opacity-0'}`}
          aria-hidden
        >
          <span ref={barRef} className="block h-full w-full origin-left bg-deep" style={{ transform: 'scaleX(0)' }} />
        </span>
      </button>
    </li>
  )
}

/** The step marks of VeloDive's own plan list: a tick when done, the number lit while it runs. */
function StepMark({ n, state }: { n: number; state: 'done' | 'now' | 'next' }) {
  return (
    <span
      className={`relative mt-[1px] grid size-8 place-items-center rounded-full text-[14px] font-semibold transition-[background-color,color,box-shadow] duration-300 ${
        state === 'now'
          ? 'bg-deep text-white shadow-[0_4px_12px_-4px_rgb(35_104_168/0.6)]'
          : state === 'done'
            ? 'bg-[rgb(35_104_168/0.1)] text-deep-2'
            : 'bg-white text-ink-2 ring-1 ring-[rgb(19_32_58/0.12)]'
      }`}
      aria-hidden
    >
      <AnimatePresence mode="popLayout" initial={false}>
        {state === 'done' ? (
          <motion.svg
            key="tick"
            width="14"
            height="14"
            viewBox="0 0 20 20"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.12 } }}
            transition={{ type: 'spring', bounce: 0, duration: 0.3 }}
          >
            <path d="m4.5 10.5 3.6 3.6 7.4-8" stroke="currentColor" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </motion.svg>
        ) : (
          <motion.span
            key="n"
            className="num"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.12 } }}
            transition={{ type: 'spring', bounce: 0, duration: 0.3 }}
          >
            {n}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  )
}

/** A small Mac desktop under the winter sky: a menu bar whose VeloDive glyph follows the bar,
 *  the recording in a dark window, and the real “On it” voice line to play. */
function Desktop({ active, children }: { active: number; children: ReactNode }) {
  const [speaking, setSpeaking] = useState(false)
  const hear = async () => {
    setSpeaking(true)
    try {
      await say('on-it', { force: true })
    } finally {
      setSpeaking(false)
    }
  }
  const status = active === 0 ? 'Listening' : active === 3 ? null : 'Working'

  return (
    <div className="sky-ground relative isolate overflow-hidden rounded-(--radius-card) shadow-(--shadow-soft) ring-1 ring-[rgb(19_32_58/0.08)]">
      <div className="flex h-8 items-center gap-4 bg-white/30 px-4 text-[12px] font-medium text-ink/85" aria-hidden>
        <span className="font-semibold text-ink">Finder</span>
        <span>File</span>
        <span>Edit</span>
        <span className="hidden sm:inline">View</span>
        <span className="hidden sm:inline">Go</span>
        <span className="ml-auto flex items-center gap-3">
          <span
            className={`flex h-[22px] items-center gap-1.5 rounded-full px-2 font-semibold transition-colors duration-300 ${
              status === 'Listening' ? 'bg-deep text-white' : status ? 'bg-white/55 text-ink' : 'text-ink'
            }`}
          >
            <MarkGlyph className="size-[13px]" />
            <AnimatePresence initial={false} mode="popLayout">
              {status && (
                <motion.span
                  key={status}
                  className="whitespace-nowrap"
                  initial={{ opacity: 0, filter: 'blur(3px)' }}
                  animate={{ opacity: 1, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, filter: 'blur(3px)', transition: { duration: 0.12 } }}
                  transition={{ duration: 0.22 }}
                >
                  {status}
                </motion.span>
              )}
            </AnimatePresence>
          </span>
          <span className="num">9:41</span>
        </span>
      </div>

      <div className="px-3 pb-5 pt-7 sm:px-[5%] sm:pb-8 sm:pt-12">
        {children}
        <div className="mt-6 flex min-h-12 items-center gap-4 sm:mt-8">
          <GlassButton size="lg" onClick={hear} icon={<HugeiconsIcon icon={VolumeHighIcon} />} iconPosition="start">
            Hear “On it”
          </GlassButton>
          <AnimatePresence>
            {speaking && (
              <motion.span
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
                transition={{ type: 'spring', bounce: 0, duration: 0.3 }}
              >
                <Waveform active={false} bars={12} color="var(--color-ink)" />
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
