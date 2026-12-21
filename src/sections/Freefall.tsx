import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { Section } from '@/components/Section'
import { Mark } from '@/components/Mark'
import { useInView, useReducedMotionPref, sleep } from '@/lib/motion'
import { release } from '@/lib/release'

const STUDY = 'https://github.com/furqan4545/VeloDive/blob/main/docs/FREEFALL-STUDY.md'
const FREEFALL = 'https://github.com/walidboulanouar/freefall'
const FREEFALL_MB = 146 // Freefall-macOS.dmg, v0.3.0 (GitHub release, 17 Dec 2026)

/* What we found testing Freefall 0.3.0 (18–21 Dec 2026) and reading its open issues: docs/FREEFALL-STUDY.md. */
const ROWS: { label: string; ours: string; theirs: string }[] = [
  {
    label: 'Sees your screen with the model you bring',
    ours: 'Asks Ollama and LM Studio what each model can do, so a model that can see gets the screen.',
    theirs: 'Guesses from the model’s name. It missed our model that can see, so it worked without looking.',
  },
  {
    label: 'Finds the models already on your Mac',
    ours: 'Uses what Ollama, LM Studio, Jan and other apps already downloaded.',
    theirs: 'Ignores them and downloads its own speech model again (670 MB).',
  },
  {
    label: 'Longer requests',
    ours: 'Looks, acts and checks every step until the screen shows the job is done.',
    theirs: 'In our tests only simple ones finished, like opening a file.',
  },
  {
    label: 'Works in the background',
    ours: 'Aims every action at the right window. Your pointer stays yours.',
    theirs: 'Scrolling goes nowhere, and key presses are often ignored.',
  },
  {
    label: 'Stays connected',
    ours: 'One Swift app: hearing, thinking and acting live together.',
    theirs: 'A Mac app and a Python brain that lose each other. Tasks fail after 1–2 seconds.',
  },
  {
    label: 'Says “done” only when it’s done',
    ours: 'Reads back what happened after every action.',
    theirs: 'Reports success when nothing was typed.',
  },
  {
    label: 'Macs it runs on',
    ours: 'macOS 10.15 or later, Apple silicon and Intel.',
    theirs: 'macOS 14 or later, Apple silicon only.',
  },
]

/** Plays once when seen: each row "runs" like a test, VeloDive passing and Freefall failing, one after another. */
function useRun(inView: boolean, rm: boolean) {
  const [step, setStep] = useState(rm ? ROWS.length : -1)
  const ran = useRef(false)
  const ctrl = useRef<AbortController | null>(null)
  const play = async () => {
    ctrl.current?.abort()
    const c = new AbortController()
    ctrl.current = c
    try {
      for (let i = 0; i <= ROWS.length; i++) {
        setStep(i)
        await sleep(i === 0 ? 250 : 420, c.signal)
      }
    } catch {
      /* stopped */
    }
  }
  useEffect(() => {
    if (rm) {
      setStep(ROWS.length)
      return
    }
    if (inView && !ran.current) {
      ran.current = true
      void play()
    }
  }, [inView, rm])
  useEffect(() => () => ctrl.current?.abort(), [])
  return { step, again: () => (rm ? setStep(ROWS.length) : void play()) }
}

function Tick({ ok, shown }: { ok: boolean; shown: boolean }) {
  return (
    <span
      className={`grid size-6 shrink-0 place-items-center rounded-full transition-[background-color,box-shadow,opacity] duration-200 ${
        !shown ? 'bg-[rgb(19_32_58/0.06)] opacity-60' : ok ? 'bg-deep text-white' : 'bg-white text-[#c4373c] shadow-[0_0_0_1.5px_rgb(196_55_60/0.55)]'
      }`}
      aria-hidden
    >
      {shown &&
        (ok ? (
          <svg width="12" height="12" viewBox="0 0 12 12"><path d="m2.6 6.3 2.2 2.2 4.6-5" stroke="currentColor" strokeWidth="1.9" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        ) : (
          <svg width="10" height="10" viewBox="0 0 10 10"><path d="m2.5 2.5 5 5m0-5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
        ))}
    </span>
  )
}

function SizeMeter({ shown }: { shown: boolean }) {
  const ours = release.use((r) => r.sizeMB)
  const share = Math.min(1, ours / FREEFALL_MB)
  const bars = [
    { name: 'VeloDive', mb: ours, w: share, tone: 'bg-[linear-gradient(90deg,#72b5ec,#9a93c4)]', text: 'text-ink' },
    { name: 'Freefall', mb: FREEFALL_MB, w: 1, tone: 'bg-[rgb(19_32_58/0.16)]', text: 'text-ink-2' },
  ]
  return (
    <div className="rounded-(--radius-card) bg-white p-6 shadow-(--shadow-soft) ring-1 ring-line sm:p-8">
      <p className="h3 text-ink">Less than half the size</p>
      <p className="mt-2 text-[15px] leading-relaxed text-ink-2">The download, as each project ships it. The AI models download separately for both.</p>
      <div className="mt-7 space-y-5">
        {bars.map((b) => (
          <div key={b.name}>
            <div className="mb-2 flex items-baseline justify-between gap-3">
              <span className={`flex items-center gap-2 text-[15px] font-semibold ${b.text}`}>
                {b.name === 'VeloDive' && <Mark className="size-4" />}
                {b.name}
              </span>
              <span className={`num font-display text-[26px] font-semibold tracking-[-0.02em] ${b.text}`}>{b.mb} MB</span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-[rgb(19_32_58/0.05)]">
              <motion.div
                className={`h-full origin-left rounded-full ${b.tone}`}
                style={{ width: `${b.w * 100}%` }}
                initial={false}
                animate={{ scaleX: shown ? 1 : 0.02 }}
                transition={{ type: 'spring', bounce: 0, duration: 0.9, delay: b.name === 'VeloDive' ? 0 : 0.12 }}
              />
            </div>
          </div>
        ))}
      </div>
      <ul className="mt-7 space-y-2 text-[15px] text-ink-2">
        <li className="flex gap-2"><span className="font-semibold text-ink">VeloDive:</span> one Swift app, speech inside it.</li>
        <li className="flex gap-2"><span className="font-semibold text-ink">Freefall:</span> a Mac app plus a Python brain.</li>
      </ul>
    </div>
  )
}

export function Freefall() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, 0.25)
  const rm = useReducedMotionPref()
  const { step, again } = useRun(inView, rm)

  return (
    <Section
      id="freefall"
      ground="snow"
      title="VeloDive and Freefall, side by side"
      lede="VeloDive started as a rebuild of Freefall. Here is what we found testing Freefall 0.3.0, and what VeloDive does instead."
    >
      <div ref={ref} className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start lg:gap-8">
        <div className="lg:sticky lg:top-[calc(var(--menubar)+24px)]">
          <SizeMeter shown={rm || step >= 0} />
        </div>

        <div className="overflow-hidden rounded-(--radius-card) bg-white shadow-(--shadow-soft) ring-1 ring-line">
          <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-4 border-b border-line bg-[#f6f7f9] px-5 py-3 text-[13px] font-semibold text-ink-2 sm:px-6">
            <span className="flex items-center gap-2 text-ink"><Mark className="size-4" /> VeloDive</span>
            <a href={FREEFALL} target="_blank" rel="noopener" className="link w-max">Freefall 0.3.0</a>
          </div>
          <ol>
            {ROWS.map((r, i) => {
              const shown = step > i
              const active = step === i
              return (
                <li
                  key={r.label}
                  className={`border-b border-line px-5 py-4 transition-colors duration-300 last:border-b-0 sm:px-6 ${active ? 'bg-[rgb(114_181_236/0.10)]' : ''}`}
                >
                  <p className="text-[15px] font-semibold text-ink">{r.label}</p>
                  <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:gap-4">
                    <p className="flex gap-2.5 text-[14px] leading-snug text-ink">
                      <Tick ok shown={shown} />
                      <span><span className="sr-only">VeloDive: </span>{r.ours}</span>
                    </p>
                    <p className="flex gap-2.5 text-[14px] leading-snug text-ink-2">
                      <Tick ok={false} shown={shown} />
                      <span><span className="sr-only">Freefall: </span>{r.theirs}</span>
                    </p>
                  </div>
                </li>
              )
            })}
          </ol>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-[#fafbfc] px-5 py-3 sm:px-6">
            <p className="text-[13px] leading-snug text-ink-2">
              Tested 18–21 Dec 2026, plus Freefall’s open issues. <a className="link" href={STUDY} target="_blank" rel="noopener">Read the full study</a>
            </p>
            <button type="button" onClick={again} className="press flex min-h-11 items-center gap-1.5 rounded-full px-3 text-[14px] font-medium text-deep-2 hover:bg-[rgb(19_32_58/0.05)]">
              <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M13.5 8a5.5 5.5 0 1 1-1.6-3.9M13.5 2.5v3h-3" /></svg>
              Run the test again
            </button>
          </div>
        </div>
      </div>
    </Section>
  )
}
