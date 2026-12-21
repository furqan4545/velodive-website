import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowUpRight01Icon } from '@hugeicons/core-free-icons'
import { Section } from '@/components/Section'
import { MacWindow } from '@/components/MacWindow'
import { Mark } from '@/components/Mark'
import { EASE_OUT, sleep, useInView, useReducedMotionPref } from '@/lib/motion'

/* From VeloDive's README, "Why VeloDive" (as of 21 Dec 2026). The "Open issues" row is left out on purpose.
   Download sizes: each project's latest GitHub release for Mac (22 Dec 2026); Freefall's background mode from
   VeloDive's Freefall study (docs/FREEFALL-STUDY.md). */
type Rival = 'freefall' | 'cua' | 'uitars' | 'agents' | 'soc' | 'oi' | 'macosuse'
type Col = 'velodive' | Rival
type Cell = { m?: 'yes' | 'no' | 'none'; t?: string; code?: boolean; status?: 'active' | 'archived' | 'quiet' }

const RIVALS: { id: Rival; name: string; url: string }[] = [
  { id: 'freefall', name: 'Freefall', url: 'https://github.com/walidboulanouar/freefall' },
  { id: 'cua', name: 'cua', url: 'https://github.com/trycua/cua' },
  { id: 'uitars', name: 'UI-TARS desktop', url: 'https://github.com/bytedance/UI-TARS-desktop' },
  { id: 'agents', name: 'Agent S', url: 'https://github.com/simular-ai/Agent-S' },
  { id: 'soc', name: 'Self-Operating Computer', url: 'https://github.com/OthersideAI/self-operating-computer' },
  { id: 'oi', name: 'Open Interface', url: 'https://github.com/AmberSahdev/Open-Interface' },
  { id: 'macosuse', name: 'macOS-use', url: 'https://github.com/browser-use/macOS-use' },
]

const Y = (t?: string): Cell => ({ m: 'yes', t })
const N = (t?: string): Cell => ({ m: 'no', t })
const D: Cell = { m: 'none' }
const ACTIVE: Cell = { status: 'active', t: 'active' }

const ROWS: { label: string; cells: Record<Col, Cell> }[] = [
  { label: 'Talk to it', cells: { velodive: Y('key or hands-free'), freefall: Y('key'), cua: N(), uitars: N(), agents: N(), soc: { m: 'yes', t: '--voice', code: true }, oi: N(), macosuse: N() } },
  { label: 'Talks back', cells: { velodive: Y('on by default'), freefall: Y('off by default'), cua: N(), uitars: N(), agents: N(), soc: N(), oi: N(), macosuse: N() } },
  { label: 'Leaves your pointer alone', cells: { velodive: Y(), freefall: N('background actions often fail'), cua: Y(), uitars: N('real cursor'), agents: D, soc: N('real cursor'), oi: N('real cursor'), macosuse: D } },
  { label: 'Runs fully on your Mac', cells: { velodive: Y(), freefall: Y(), cua: D, uitars: D, agents: Y('Ollama'), soc: Y('Ollama'), oi: N('OpenAI'), macosuse: N('cloud (local planned)') } },
  { label: 'One native app', cells: { velodive: Y('Swift'), freefall: N('app + helper programs'), cua: N('toolkit for coders'), uitars: N('web-page app'), agents: N('Python'), soc: N('Python'), oi: N('Python'), macosuse: N('Python') } },
  { label: 'Macs it runs on', cells: { velodive: { t: '10.15+, Apple silicon and Intel' }, freefall: { t: '14+, Apple silicon only' }, cua: { t: '14+' }, uitars: D, agents: { t: '14+, Apple silicon (app)' }, soc: D, oi: D, macosuse: D } },
  { label: 'Download size', cells: { velodive: { t: '63 MB' }, freefall: { t: '146 MB' }, cua: { t: '333 MB (Cua app)' }, uitars: { t: '98 MB' }, agents: { t: '191 MB' }, soc: { t: 'Python install' }, oi: { t: '28 MB (OpenAI only)' }, macosuse: { t: 'Python install' } } },
  { label: 'Status', cells: { velodive: ACTIVE, freefall: ACTIVE, cua: ACTIVE, uitars: { status: 'archived', t: 'archived' }, agents: ACTIVE, soc: { status: 'quiet', t: 'last push Oct 2026' }, oi: ACTIVE, macosuse: { status: 'archived', t: 'archived' } } },
]

function useWide() {
  const subscribe = useCallback((cb: () => void) => {
    const m = window.matchMedia('(min-width: 1024px)')
    m.addEventListener('change', cb)
    return () => m.removeEventListener('change', cb)
  }, [])
  return useSyncExternalStore(subscribe, () => window.matchMedia('(min-width: 1024px)').matches, () => true)
}

export function Compare() {
  const [sel, setSel] = useState<Rival>('freefall')
  const wide = useWide()
  const rm = useReducedMotionPref()
  const frame = useRef<HTMLDivElement>(null)
  const inView = useInView(frame, 0.2)
  // The first time the table is in view, a highlight runs down VeloDive's rows once and ticks each check;
  // after that the rows answer the visitor's pointer and keyboard. Nothing is hidden before or after.
  const [scan, setScan] = useState(-1)
  const scanned = useRef(false)
  useEffect(() => {
    if (!inView || rm || scanned.current) return
    scanned.current = true
    const ac = new AbortController()
    void (async () => {
      try {
        await sleep(350, ac.signal)
        for (let i = 0; i < ROWS.length; i++) {
          setScan(i)
          await sleep(300, ac.signal)
        }
      } catch { /* left the screen */ }
      setScan(-1)
    })()
    return () => { ac.abort(); setScan(-1) }
  }, [inView, rm])

  // The rival you pick moves next to VeloDive (wide screens), or is the one shown beside it (phones and tablets).
  const ordered = [RIVALS.find((r) => r.id === sel)!, ...RIVALS.filter((r) => r.id !== sel)]
  const layout = wide && !rm ? ('position' as const) : false
  const spring = { type: 'spring' as const, bounce: 0, duration: 0.45 }

  return (
    <Section
      id="compare"
      ground="frost"
      title="VeloDive and other open-source agents"
      lede="Others are research code, frameworks, or several programs glued together. VeloDive is one app you talk to."
    >
      <MotionConfig reducedMotion="user">
        <div ref={frame}>
          <MacWindow
            title={<><span className="sm:hidden">Agents</span><span className="hidden sm:inline">Open-source computer agents</span></>}
            aria-label="VeloDive compared with seven open-source computer agents"
            toolbar={
              <div className="flex flex-col gap-1.5 px-3 py-2.5 sm:flex-row sm:items-center sm:gap-3">
                <p id="compare-with" className="shrink-0 px-1 text-[13px] font-semibold text-ink-2">Compare with</p>
                <div role="group" aria-labelledby="compare-with" className="-mx-3 -my-1.5 flex gap-1.5 overflow-x-auto px-3 py-1.5 [scrollbar-width:none] sm:mx-0 sm:px-1.5">
                  {RIVALS.map((r) => {
                    const on = r.id === sel
                    return (
                      <button
                        key={r.id}
                        type="button"
                        aria-pressed={on}
                        onClick={() => setSel(r.id)}
                        className={`press min-h-11 shrink-0 whitespace-nowrap rounded-full px-3.5 text-[13.5px] font-medium ring-1 transition-[background-color,color,box-shadow] duration-200 lg:min-h-9 ${
                          on ? 'bg-white text-ink shadow-(--shadow-soft) ring-[rgb(35_104_168/0.35)]' : 'text-ink-2 ring-transparent hover:bg-white/70 hover:text-ink'
                        }`}
                      >
                        {r.name}
                      </button>
                    )
                  })}
                </div>
              </div>
            }
          >
            <div className="px-2 pb-3 pt-2 sm:px-4 lg:px-5 lg:pb-4">
              <table className="w-full table-fixed border-separate border-spacing-0 text-left">
                <caption className="sr-only">VeloDive compared with other open-source computer agents, from each project’s README and GitHub page on 21 Dec 2026</caption>
                <thead>
                  <tr>
                    <th scope="col" className="w-[34%] pb-3 sm:w-[30%] lg:w-[15%]"><span className="sr-only">What it does</span></th>
                    <th scope="col" className="w-[33%] rounded-t-2xl bg-[rgb(114_181_236/0.16)] px-2 pb-3 pt-3.5 align-bottom sm:px-2.5 sm:w-[35%] lg:w-[12.5%] lg:px-3">
                      <span className="flex flex-col items-start gap-1 text-[14px] font-semibold text-ink sm:flex-row sm:items-center sm:gap-2 sm:text-[15px]">
                        <Mark className="size-5 shrink-0" />
                        VeloDive
                      </span>
                    </th>
                    {ordered.map((r) => (
                      <motion.th
                        key={r.id}
                        layout={layout}
                        transition={spring}
                        scope="col"
                        className={`rounded-t-2xl px-2 pb-3 pt-3.5 align-bottom sm:px-2.5 lg:px-3 ${r.id === sel ? 'lg:relative lg:z-10 lg:bg-[#f5f6f8]' : 'hidden lg:table-cell'}`}
                      >
                        <a href={r.url} target="_blank" rel="noopener" className="link group/link inline text-[14px] font-semibold leading-snug">
                          {r.name}
                          <HugeiconsIcon icon={ArrowUpRight01Icon} size={13} strokeWidth={2.2} className="ml-0.5 inline align-[-1px]" aria-hidden />
                          <span className="sr-only"> on GitHub</span>
                        </a>
                      </motion.th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {ROWS.map((row, ri) => {
                    const last = ri === ROWS.length - 1
                    return (
                      <tr key={row.label} className="group/row" data-hot={scan === ri ? '' : undefined}>
                        <th
                          scope="row"
                          tabIndex={0}
                          className="border-t border-line py-3.5 pl-1 pr-3 align-top text-[14px] font-semibold leading-snug text-ink transition-colors duration-150 group-hover/row:bg-[rgb(19_32_58/0.03)] group-focus-within/row:bg-[rgb(19_32_58/0.03)] group-data-hot/row:bg-[rgb(19_32_58/0.03)] sm:text-[15px] lg:pl-2"
                        >
                          {row.label}
                        </th>
                        <td
                          className={`border-t border-[rgb(35_104_168/0.12)] bg-[rgb(114_181_236/0.16)] px-2 py-3.5 align-top sm:px-2.5 transition-colors duration-150 group-hover/row:bg-[rgb(114_181_236/0.26)] group-focus-within/row:bg-[rgb(114_181_236/0.26)] group-data-hot/row:bg-[rgb(114_181_236/0.26)] lg:px-3 ${last ? 'rounded-b-2xl' : ''}`}
                        >
                          <Value c={row.cells.velodive} tick={scan === ri ? ri + 1 : 0} strong />
                        </td>
                        {ordered.map((r) => (
                          <motion.td
                            key={r.id}
                            layout={layout}
                            transition={spring}
                            className={`border-t border-line px-2 py-3.5 align-top sm:px-2.5 transition-colors duration-150 group-hover/row:bg-[rgb(19_32_58/0.03)] group-focus-within/row:bg-[rgb(19_32_58/0.03)] group-data-hot/row:bg-[rgb(19_32_58/0.03)] lg:px-3 ${
                              r.id === sel ? `lg:relative lg:z-10 lg:bg-[#f5f6f8] lg:group-hover/row:bg-[#eceef2] lg:group-focus-within/row:bg-[#eceef2] lg:group-data-hot/row:bg-[#eceef2] ${last ? 'rounded-b-2xl' : ''}` : 'hidden lg:table-cell'
                            }`}
                          >
                            {wide ? (
                              <Value c={row.cells[r.id]} />
                            ) : (
                              <AnimatePresence mode="popLayout" initial={false}>
                                <motion.div
                                  key={r.id}
                                  initial={{ opacity: 0, y: 4, filter: 'blur(2px)' }}
                                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                                  transition={{ type: 'spring', bounce: 0, duration: 0.35, delay: ri * 0.025 }}
                                >
                                  <Value c={row.cells[r.id]} />
                                </motion.div>
                              </AnimatePresence>
                            )}
                          </motion.td>
                        ))}
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </MacWindow>
        </div>

        <div className="mt-5 flex flex-col gap-2 text-[14px] leading-snug text-ink-2 md:flex-row md:items-start md:gap-8">
          <p className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-1" aria-hidden>
            <span className="flex items-center gap-1.5"><Mk m="yes" /> yes</span>
            <span className="flex items-center gap-1.5"><Mk m="no" /> no</span>
            <span className="flex items-center gap-1.5"><Mk m="none" /> the project doesn’t say</span>
          </p>
          <p>From each project’s README and GitHub page on 21 Dec 2026, and its latest Mac download on 22 Dec 2026. Muse Glimmer, VeloDive’s default brain on your Mac, needs Apple silicon with 32 GB of memory.</p>
        </div>
      </MotionConfig>
    </Section>
  )
}

/** One cell: a drawn check, cross or dash (with words for screen readers), then the README's note. */
function Value({ c, tick = 0, strong }: { c: Cell; tick?: number; strong?: boolean }) {
  if (c.status) {
    const dot = c.status === 'active' ? 'bg-go' : c.status === 'archived' ? 'bg-ink-3' : 'bg-[#ff9f0a]'
    return (
      <span className="inline-flex items-center gap-2 text-[13.5px] leading-snug">
        <span className={`size-2 shrink-0 rounded-full ${dot}`} aria-hidden />
        <span className={c.status === 'archived' ? 'font-semibold text-ink' : strong ? 'text-ink' : 'text-ink-2'}>{c.t}</span>
      </span>
    )
  }
  return (
    <div className="flex flex-col items-start gap-1.5">
      {c.m && <Mk m={c.m} tick={tick} />}
      {c.t &&
        (c.code ? (
          <code className="rounded-md bg-[rgb(19_32_58/0.05)] px-1.5 py-0.5 font-mono text-[12.5px] text-ink">{c.t}</code>
        ) : (
          <span className={`text-[13.5px] leading-snug ${strong ? 'text-ink' : 'text-ink-2'}`}>{c.t}</span>
        ))}
    </div>
  )
}

function Mk({ m, tick = 0 }: { m: 'yes' | 'no' | 'none'; tick?: number }) {
  if (m === 'yes') {
    return (
      <span className="grid size-[22px] shrink-0 place-items-center rounded-full bg-deep text-white">
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
          <motion.path
            key={tick}
            d="M2.4 6.3 4.9 8.7 9.7 3.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={tick ? { pathLength: 0 } : false}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.34, ease: EASE_OUT }}
          />
        </svg>
        <span className="sr-only">Yes</span>
      </span>
    )
  }
  if (m === 'no') {
    return (
      <span className="grid size-[22px] shrink-0 place-items-center rounded-full text-ink-3 ring-[1.5px] ring-inset ring-[rgb(19_32_58/0.3)]">
        <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden>
          <path d="M2.5 2.5 7.5 7.5M7.5 2.5 2.5 7.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
        <span className="sr-only">No</span>
      </span>
    )
  }
  return (
    <span className="grid h-[22px] w-[22px] shrink-0 place-items-center text-ink-3">
      <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
        <path d="M2.5 6h7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
      <span className="sr-only">Not stated</span>
    </span>
  )
}
