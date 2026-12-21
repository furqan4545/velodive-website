import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { Section } from '@/components/Section'
import { MacWindow } from '@/components/MacWindow'
import { Mark } from '@/components/Mark'
import { useInView, useReducedMotionPref, sleep } from '@/lib/motion'
import { release } from '@/lib/release'

const STUDY = 'https://github.com/furqan4545/VeloDive/blob/main/docs/FREEFALL-STUDY.md'
const FREEFALL = 'https://github.com/walidboulanouar/freefall'
const FREEFALL_MB = 146 // Freefall-macOS.dmg, v0.3.0 (GitHub release, 17 Dec 2026)

/* VeloDive against Freefall, the app it set out to replace: what we found testing Freefall 0.3.0
   (18–21 Dec 2026) and reading its open issues (docs/FREEFALL-STUDY.md in VeloDive's repo). */
type Row = { label: string; ours: string; theirs: string; size?: boolean }
const ROWS: Row[] = [
  {
    label: 'Sees your screen',
    ours: 'A fresh picture and the list of buttons every step, with any model that can see.',
    theirs: 'Guesses from a model’s name whether it can see. It missed ours, so it worked blind.',
  },
  {
    label: 'Long, multi-step requests',
    ours: 'Looks, acts and checks each step until the screen shows the job is done.',
    theirs: 'In our tests only simple ones finished, like opening a file.',
  },
  {
    label: 'Uses the model you bring',
    ours: 'Finds what Ollama, LM Studio, Jan and other apps already downloaded.',
    theirs: 'Doesn’t find them, and downloads its own speech model again (670 MB).',
  },
  {
    label: 'Works in the background',
    ours: 'Every action aimed at the right window. Your pointer stays yours.',
    theirs: 'Scrolling goes nowhere and key presses are often ignored.',
  },
  {
    label: 'Keeps working',
    ours: 'One Swift app. Hearing, thinking and acting live together.',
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
  { label: 'Download size', ours: '', theirs: '', size: true },
]

/* The others, from each project's README and GitHub page (21 Dec 2026) and its latest Mac download (22 Dec 2026). */
const OTHERS: { name: string; url: string; pointer: string; mac: string; kind: string; size: string; status: string }[] = [
  { name: 'cua', url: 'https://github.com/trycua/cua', pointer: 'Stays yours', mac: 'Not stated', kind: 'Toolkit for coders', size: '333 MB (Cua app)', status: 'Active' },
  { name: 'UI-TARS desktop', url: 'https://github.com/bytedance/UI-TARS-desktop', pointer: 'Takes your real cursor', mac: 'Not stated', kind: 'Web-page app', size: '98 MB', status: 'Archived' },
  { name: 'Agent S', url: 'https://github.com/simular-ai/Agent-S', pointer: 'Not stated', mac: 'Yes, with Ollama', kind: 'Python', size: '191 MB', status: 'Active' },
  { name: 'Self-Operating Computer', url: 'https://github.com/OthersideAI/self-operating-computer', pointer: 'Takes your real cursor', mac: 'Yes, with Ollama', kind: 'Python', size: 'Python install', status: 'Last push Oct 2026' },
  { name: 'Open Interface', url: 'https://github.com/AmberSahdev/Open-Interface', pointer: 'Takes your real cursor', mac: 'No, OpenAI only', kind: 'Python', size: '28 MB', status: 'Active' },
  { name: 'macOS-use', url: 'https://github.com/browser-use/macOS-use', pointer: 'Not stated', mac: 'No, cloud', kind: 'Python', size: 'Python install', status: 'Archived' },
]

/** Plays once when seen: each row runs like a test, VeloDive passing and Freefall failing, one after another. */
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
        await sleep(i === 0 ? 250 : 380, c.signal)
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

function SizeCell({ mb, share, ours, shown }: { mb: number; share: number; ours: boolean; shown: boolean }) {
  return (
    <div className="min-w-0 flex-1">
      <p className={`num font-display text-[22px] font-semibold leading-none tracking-[-0.02em] ${ours ? 'text-ink' : 'text-ink-2'}`}>
        {mb} MB
        {ours && share < 0.5 && (
          <span className="ml-2 align-middle font-sans text-[13px] font-semibold tracking-normal text-deep-2">
            {share < 0.1 ? 'less than a tenth' : share < 0.25 ? 'less than a quarter' : 'less than half'}
          </span>
        )}
      </p>
      <div className="mt-2.5 h-2.5 overflow-hidden rounded-full bg-[rgb(19_32_58/0.06)]">
        <motion.div
          className={`h-full origin-left rounded-full ${ours ? 'bg-[linear-gradient(90deg,#72b5ec,#9a93c4)]' : 'bg-[rgb(19_32_58/0.2)]'}`}
          style={{ width: `${share * 100}%` }}
          initial={false}
          animate={{ scaleX: shown ? 1 : 0.03 }}
          transition={{ type: 'spring', bounce: 0, duration: 0.9, delay: ours ? 0 : 0.12 }}
        />
      </div>
    </div>
  )
}

export function Compare() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, 0.2)
  const rm = useReducedMotionPref()
  const { step, again } = useRun(inView, rm)
  const ours = release.use((r) => r.sizeMB)

  return (
    <Section
      id="compare"
      ground="frost"
      title="VeloDive and Freefall, tested"
      lede="VeloDive set out to replace Freefall. Here is what we found testing Freefall 0.3.0, next to what VeloDive does."
    >
      <div ref={ref}>
        <MacWindow title="VeloDive against Freefall" aria-label="VeloDive compared with Freefall 0.3.0">
          <div className="hidden grid-cols-[minmax(0,0.8fr)_minmax(0,1.1fr)_minmax(0,1.1fr)] gap-6 border-b border-line bg-[#f6f7f9] px-6 py-3.5 text-[14px] font-semibold md:grid">
            <span aria-hidden />
            <span className="flex items-center gap-2 text-ink"><Mark className="size-5" /> VeloDive</span>
            <a href={FREEFALL} target="_blank" rel="noopener" className="link w-max">Freefall 0.3.0</a>
          </div>
          <ol>
            {ROWS.map((r, i) => {
              const shown = step > i
              const active = step === i
              return (
                <li
                  key={r.label}
                  className={`grid grid-cols-1 gap-2.5 border-b border-line px-5 py-4 transition-colors duration-300 last:border-b-0 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.1fr)_minmax(0,1.1fr)] md:gap-6 md:px-6 md:py-5 ${
                    active ? 'bg-[rgb(114_181_236/0.10)]' : ''
                  }`}
                >
                  <p className="text-[15px] font-semibold leading-snug text-ink md:text-[16px]">{r.label}</p>
                  {r.size ? (
                    <>
                      <div className="flex gap-3"><span className="sr-only">VeloDive: </span><SizeSmall label="VeloDive" /><SizeCell mb={ours} share={Math.min(1, ours / FREEFALL_MB)} ours shown={rm || shown} /></div>
                      <div className="flex gap-3"><span className="sr-only">Freefall: </span><SizeSmall label="Freefall" /><SizeCell mb={FREEFALL_MB} share={1} ours={false} shown={rm || shown} /></div>
                    </>
                  ) : (
                    <>
                      <p className="flex gap-2.5 text-[15px] leading-snug text-ink">
                        <Tick ok shown={shown} />
                        <span><span className="font-semibold md:hidden">VeloDive: </span><span className="sr-only max-md:hidden">VeloDive: </span>{r.ours}</span>
                      </p>
                      <p className="flex gap-2.5 text-[15px] leading-snug text-ink-2">
                        <Tick ok={false} shown={shown} />
                        <span><span className="font-semibold text-ink md:hidden">Freefall: </span><span className="sr-only max-md:hidden">Freefall: </span>{r.theirs}</span>
                      </p>
                    </>
                  )}
                </li>
              )
            })}
          </ol>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-[#fafbfc] px-5 py-3 md:px-6">
            <p className="text-[13px] leading-snug text-ink-2">
              Tested 18–21 Dec 2026, plus Freefall’s open issues. <a className="link" href={STUDY} target="_blank" rel="noopener">Read the full study</a>
            </p>
            <button type="button" onClick={again} className="press flex min-h-11 items-center gap-1.5 rounded-full px-3 text-[14px] font-medium text-deep-2 hover:bg-[rgb(19_32_58/0.05)]">
              <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M13.5 8a5.5 5.5 0 1 1-1.6-3.9M13.5 2.5v3h-3" /></svg>
              Run the test again
            </button>
          </div>
        </MacWindow>
      </div>

      <div className="mt-14">
        <h3 className="h3 text-ink">The other open-source agents</h3>
        <p className="mt-2 max-w-[40em] text-[15px] leading-relaxed text-ink-2">Most are research code, frameworks or Python scripts, not one app you talk to.</p>
        <div className="mt-5 overflow-x-auto rounded-(--radius-card) bg-white shadow-(--shadow-soft) ring-1 ring-line">
          <table className="w-full min-w-[720px] border-collapse text-left text-[14px]">
            <caption className="sr-only">Other open-source computer agents, from each project’s README and GitHub page</caption>
            <thead>
              <tr className="border-b border-line bg-[#f6f7f9] text-[13px] text-ink-2">
                <th scope="col" className="px-5 py-3 font-semibold">Project</th>
                <th scope="col" className="px-4 py-3 font-semibold">Your pointer</th>
                <th scope="col" className="px-4 py-3 font-semibold">Runs on your Mac</th>
                <th scope="col" className="px-4 py-3 font-semibold">What it is</th>
                <th scope="col" className="px-4 py-3 font-semibold">Download</th>
                <th scope="col" className="px-4 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {OTHERS.map((o) => (
                <tr key={o.name} className="border-b border-line last:border-b-0 transition-colors hover:bg-[rgb(114_181_236/0.06)]">
                  <th scope="row" className="px-5 py-3 font-semibold text-ink">
                    <a className="link" href={o.url} target="_blank" rel="noopener">{o.name}</a>
                  </th>
                  <td className={`px-4 py-3 ${o.pointer === 'Takes your real cursor' ? 'text-[#a3333a]' : 'text-ink-2'}`}>{o.pointer}</td>
                  <td className={`px-4 py-3 ${o.mac.startsWith('No,') ? 'text-[#a3333a]' : 'text-ink-2'}`}>{o.mac}</td>
                  <td className="px-4 py-3 text-ink-2">{o.kind}</td>
                  <td className="num px-4 py-3 text-ink-2">{o.size}</td>
                  <td className="px-4 py-3 text-ink-2">{o.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-[13px] text-ink-2">From each project’s README and GitHub page on 21 Dec 2026, and its latest Mac download on 22 Dec 2026.</p>
      </div>
    </Section>
  )
}

function SizeSmall({ label }: { label: string }) {
  return <span className="w-[68px] shrink-0 pt-1 text-[13px] font-semibold text-ink-2 md:hidden">{label}</span>
}
