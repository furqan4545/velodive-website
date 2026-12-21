import { useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { MacWindow } from '@/components/MacWindow'
import { hero, moveCursorTo, DESIGN } from './hero'

/* ---------- Safari ---------- */

export function SafariApp({ active }: { active: boolean }) {
  const s = hero.use((st) => st.safari)
  const address = s.results && !s.focused ? 'Search: weather in Tokyo' : s.typed
  return (
    <MacWindow
      active={active}
      quiet={!active}
      aria-label="Safari"
      className="h-full w-full"
      toolbar={
        <div className="flex h-11 items-center gap-3 px-3">
          <div className="flex gap-3 text-ink-3" aria-hidden>
            <Chevron dir="left" />
            <Chevron dir="right" />
          </div>
          <div
            data-target="safari-address"
            className={`mx-auto flex h-8 w-[62%] items-center gap-2 rounded-[10px] px-3 text-[13px] transition-[box-shadow,background-color] duration-200 ${s.focused ? 'bg-white shadow-[0_0_0_3px_rgb(114_181_236/0.45)]' : 'bg-[rgb(19_32_58/0.06)]'}`}
          >
            <SearchGlyph />
            <span className={`truncate ${address ? 'text-ink' : 'text-ink-3'}`}>{address || 'Search or enter website name'}</span>
            {s.focused && <span className="-ml-1.5 h-4 w-[1.5px] animate-[vd-caret_1s_steps(1)_infinite] bg-deep" />}
          </div>
        </div>
      }
    >
      <AnimatePresence mode="wait" initial={false}>
        {s.results ? (
          <motion.div key="results" className="absolute inset-0 overflow-hidden bg-white px-6 pt-5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
            <p className="text-[12px] text-ink-3">About 1,240,000 results</p>
            <div className="mt-3 flex items-center gap-5 rounded-2xl bg-[linear-gradient(160deg,#5aa6e6,#8fbfe4_60%,#b9b4d6)] px-5 py-4 text-white shadow-(--shadow-soft)">
              <div>
                <p className="text-[13px] font-medium opacity-90">Tokyo, Japan</p>
                <p className="font-display text-[44px] font-semibold leading-none tracking-[-0.03em]">9°</p>
                <p className="mt-1 text-[13px] opacity-90">Clear · H 12° L 4°</p>
              </div>
              <div className="ml-auto grid grid-cols-5 gap-3 text-center text-[12px]">
                {[['Now', '9°'], ['3 PM', '11°'], ['6 PM', '8°'], ['9 PM', '6°'], ['12 AM', '5°']].map(([h, t]) => (
                  <div key={h}>
                    <p className="opacity-85">{h}</p>
                    <SunGlyph />
                    <p className="font-semibold">{t}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-4 space-y-3 text-[13px]">
              <p><span className="font-semibold text-deep-2">Tokyo weather forecast, 10 days</span><br /><span className="text-ink-3">Clear skies through Thursday, light wind from the north.</span></p>
              <p><span className="font-semibold text-deep-2">Hourly weather for Tokyo</span><br /><span className="text-ink-3">Temperature, rain and wind, hour by hour.</span></p>
            </div>
          </motion.div>
        ) : (
          <motion.div key="start" className="absolute inset-0 bg-[#fbfbfd] px-8 pt-7" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            <p className="text-[15px] font-semibold text-ink">Favorites</p>
            <div className="mt-4 grid grid-cols-4 gap-5">
              {[['Videos', '#ff3b30'], ['Code', '#24292f'], ['Encyclopedia', '#636366'], ['Maps', '#34c759'], ['News', '#ff2d55'], ['Weather', '#0a84ff'], ['Music', '#fa2d48'], ['Notes', '#f5b800']].map(([n, c]) => (
                <div key={n} className="flex flex-col items-center gap-1.5">
                  <span className="grid size-14 place-items-center rounded-[14px] text-white shadow-[0_1px_2px_rgb(0_0_0/0.08)]" style={{ background: c }}>
                    <FavGlyph name={n} />
                  </span>
                  <span className="text-[11px] text-ink-2">{n}</span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </MacWindow>
  )
}

/* ---------- Mail ---------- */

export function MailApp({ active }: { active: boolean }) {
  const m = hero.use((st) => st.mail)
  const question = hero.use((st) => st.question)
  return (
    <MacWindow active={active} quiet={!active} aria-label="Mail" className="h-full w-full" bodyClassName="flex">
      <div className="hidden w-[132px] shrink-0 border-r border-[rgb(19_32_58/0.07)] bg-[#f6f7f9] px-3 pt-3 text-[12px] sm:block">
        <p className="mb-2 font-semibold text-ink-3">Favorites</p>
        <p className="flex justify-between rounded-md bg-[rgb(114_181_236/0.22)] px-2 py-1 font-medium text-ink">Inbox <span className="text-ink-2">2</span></p>
        <p className="px-2 py-1 text-ink-2">Sent</p>
        <p className="px-2 py-1 text-ink-2">Drafts</p>
      </div>
      <div className="w-[170px] shrink-0 border-r border-[rgb(19_32_58/0.07)] text-[12px]">
        <div className="border-b border-[rgb(19_32_58/0.06)] bg-[rgb(114_181_236/0.14)] px-3 py-2.5">
          <p className="flex justify-between font-semibold text-ink">Maya <span className="font-normal text-ink-3">9:41</span></p>
          <p className="text-ink">Dinner on Friday?</p>
          <p className="truncate text-ink-3">We’re booking a table for six…</p>
        </div>
        <div className="px-3 py-2.5">
          <p className="flex justify-between font-semibold text-ink">Studio Rent <span className="font-normal text-ink-3">Mon</span></p>
          <p className="text-ink">Your receipt</p>
          <p className="truncate text-ink-3">Thanks, we got your payment.</p>
        </div>
      </div>
      <div className="relative min-w-0 flex-1 px-5 pt-3 text-[13px]">
        <div className="flex items-center justify-end gap-2">
          <button tabIndex={-1} data-target="mail-reply" className={`rounded-md px-2.5 py-1 text-[12px] font-medium text-ink-2 ring-1 ring-[rgb(19_32_58/0.1)] ${m.reply ? 'bg-[rgb(114_181_236/0.22)] text-ink' : 'bg-white'}`}>
            Reply
          </button>
          <span className="rounded-md bg-white px-2.5 py-1 text-[12px] font-medium text-ink-3 ring-1 ring-[rgb(19_32_58/0.1)]">Forward</span>
        </div>
        <p className="mt-2 font-semibold text-ink">Maya</p>
        <p className="text-[12px] text-ink-3">To: you · Dinner on Friday?</p>
        <p className="mt-3 leading-relaxed text-ink">We’re booking a table for six at 8 on Friday. Are you coming?</p>
        <AnimatePresence>
          {m.reply && (
            <motion.div
              className="absolute inset-x-3 bottom-3 rounded-xl bg-white p-3 shadow-[0_12px_32px_-8px_rgb(19_32_58/0.3)] ring-1 ring-[rgb(19_32_58/0.1)]"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10, transition: { duration: 0.18 } }}
              transition={{ type: 'spring', bounce: 0, duration: 0.4 }}
            >
              <div className="flex items-center justify-between text-[12px] text-ink-3">
                <span>To: Maya</span>
                <span data-target="mail-send" className={`rounded-md px-2.5 py-1 font-semibold text-white transition-colors ${question ? 'bg-deep' : 'bg-deep/80'}`}>Send</span>
              </div>
              <p data-target="mail-body" className="mt-2 min-h-[2.6em] text-ink">
                {m.text}
                <span className="ml-px inline-block h-[1.05em] w-[1.5px] translate-y-[2px] animate-[vd-caret_1s_steps(1)_infinite] bg-deep" />
              </p>
            </motion.div>
          )}
        </AnimatePresence>
        <AnimatePresence>
          {m.sent && (
            <motion.p className="absolute bottom-4 left-5 right-5 truncate rounded-full bg-[rgb(52_199_89/0.14)] px-3 py-1 text-[12px] font-semibold text-[#1f7a3a]" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              Sent: “I’m in. See you Friday.”
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </MacWindow>
  )
}

/* ---------- Whiteboard ---------- */

const APPLE = [
  'M150 74 C120 54 76 62 69 106 C62 152 96 198 128 196 C140 195 145 190 150 189',
  'M150 74 C180 54 224 62 231 106 C238 152 204 198 172 196 C160 195 155 190 150 189',
  'M150 76 C149 60 153 47 162 36',
  'M157 55 C165 36 188 30 201 37 C191 52 174 59 157 55 Z',
]

export function BoardApp({ active }: { active: boolean }) {
  const b = hero.use((st) => st.board)
  const running = hero.use((st) => st.running === 'apple')
  const svgRef = useRef<SVGSVGElement>(null)
  const pathRefs = useRef<(SVGPathElement | null)[]>([])

  useEffect(() => {
    if (!running || b.strokes >= APPLE.length) return
    const path = pathRefs.current[b.strokes]
    const svg = svgRef.current
    const stage = svg?.closest<HTMLElement>('[data-stage]')
    if (!path || !svg || !stage) return
    const len = path.getTotalLength()
    const p = path.getPointAtLength(len * b.progress)
    const r = svg.getBoundingClientRect()
    const s = stage.getBoundingClientRect()
    const k = s.width / DESIGN.w || 1
    moveCursorTo((r.left - s.left + (p.x / 300) * r.width) / k, (r.top - s.top + (p.y / 220) * r.height) / k)
  }, [running, b.strokes, b.progress])

  return (
    <MacWindow
      active={active}
      quiet={!active}
      aria-label="Whiteboard in a browser"
      className="h-full w-full"
      toolbar={
        <div className="flex h-10 items-center gap-1.5 px-3 text-[12px] text-ink-2">
          <span className="font-semibold text-ink">Whiteboard</span>
          <span className="mx-2 h-4 w-px bg-[rgb(19_32_58/0.12)]" />
          {['Pen', 'Line', 'Circle', 'Eraser'].map((t, i) => (
            <span key={t} className={`rounded-md px-2 py-0.5 ${i === 0 ? 'bg-[rgb(114_181_236/0.22)] font-semibold text-ink' : ''}`}>{t}</span>
          ))}
        </div>
      }
    >
      <div data-target="board-canvas" className="absolute inset-0 bg-white [background-image:radial-gradient(rgb(19_32_58/0.12)_1px,transparent_1.2px)] [background-size:18px_18px]">
        <svg ref={svgRef} viewBox="0 0 300 220" className="absolute inset-[6%] h-[88%] w-[88%]" aria-hidden>
          {APPLE.map((d, i) => {
            const drawn = i < b.strokes
            const current = running && i === b.strokes
            const color = i === 3 ? '#34a853' : i === 2 ? '#6b4a2f' : '#e5484d'
            return (
              <path
                key={i}
                ref={(el) => { pathRefs.current[i] = el }}
                d={d}
                fill={i === 3 && drawn ? 'rgb(52 168 83 / 0.18)' : 'none'}
                stroke={color}
                strokeWidth={5}
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength={1}
                strokeDasharray="1 1"
                strokeDashoffset={drawn ? 0 : current ? 1 - b.progress : 1}
                style={{ transition: 'fill 300ms ease' }}
              />
            )
          })}
        </svg>
      </div>
    </MacWindow>
  )
}

/* ---------- Desktop icons ---------- */

const PDFS = ['Invoice March.pdf', 'W-2 2026.pdf', 'Receipts.pdf']

export function DesktopIcons({ compact = false }: { compact?: boolean }) {
  const f = hero.use((st) => st.files)
  return (
    <div className={`absolute right-0 top-2 flex flex-col items-center gap-3 ${compact ? 'w-[80px]' : 'w-[96px]'}`} aria-label="Desktop">
      <AnimatePresence>
        {f.folder && (
          <motion.div
            key="taxes"
            data-target="taxes"
            className="flex flex-col items-center gap-1"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: f.moved > 0 ? [1, 1.08, 1] : 1 }}
            transition={{ type: 'spring', bounce: 0.25, duration: 0.45 }}
          >
            <FolderIcon />
            <span className="rounded px-1 text-center text-[11px] font-medium leading-tight text-ink [text-shadow:0_0_6px_rgb(255_255_255/0.9),0_1px_1px_rgb(255_255_255/0.8)]">Taxes</span>
          </motion.div>
        )}
      </AnimatePresence>
      {PDFS.map((n, i) => {
        const moved = f.moved > i
        return (
          <motion.div
            key={n}
            className="flex flex-col items-center gap-1"
            animate={moved ? { opacity: 0, scale: 0.35, y: -(i + 1) * 78 } : { opacity: 1, scale: 1, y: 0 }}
            transition={{ type: 'spring', bounce: 0, duration: 0.5 }}
          >
            <PdfIcon />
            <span className="w-[88px] text-center text-[11px] font-medium leading-tight text-ink [text-shadow:0_0_6px_rgb(255_255_255/0.9),0_1px_1px_rgb(255_255_255/0.8)]">{n}</span>
          </motion.div>
        )
      })}
    </div>
  )
}

function PdfIcon() {
  return (
    <svg width="40" height="50" viewBox="0 0 40 50" aria-hidden className="drop-shadow-[0_2px_4px_rgb(19_32_58/0.25)]">
      <path d="M3 2h24l10 10v34a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" fill="#fff" />
      <path d="M27 2v8a2 2 0 0 0 2 2h8" fill="#e8ecf2" />
      <rect x="6" y="30" width="28" height="11" rx="2.5" fill="#e5484d" />
      <text x="20" y="38.6" textAnchor="middle" fontSize="8" fontWeight="700" fill="#fff" fontFamily="-apple-system, sans-serif">PDF</text>
      <path d="M8 17h18M8 21h22M8 25h14" stroke="#cfd6e0" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

function FolderIcon() {
  return (
    <svg width="54" height="44" viewBox="0 0 54 44" aria-hidden className="drop-shadow-[0_2px_4px_rgb(19_32_58/0.25)]">
      <path d="M3 6a3 3 0 0 1 3-3h13l4 4h25a3 3 0 0 1 3 3v3H3z" fill="#5fa8ea" />
      <rect x="2" y="10" width="50" height="32" rx="4" fill="#7cbcf2" />
      <rect x="2" y="10" width="50" height="3" rx="1.5" fill="#a5d2f7" />
    </svg>
  )
}

/** Simple drawn marks for the start page's favorites (one stroke weight, no real logos). */
function FavGlyph({ name }: { name: string }) {
  const p = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden>
      {name === 'Videos' && <path d="M9 7.5v9l7.5-4.5z" fill="currentColor" />}
      {name === 'Code' && <path {...p} d="m8.5 8-4 4 4 4M15.5 8l4 4-4 4M13.2 6.5l-2.4 11" />}
      {name === 'Encyclopedia' && <path {...p} d="M5 5.5h5a2 2 0 0 1 2 2v11a2 2 0 0 0-2-2H5zM19 5.5h-5a2 2 0 0 0-2 2v11a2 2 0 0 1 2-2h5z" />}
      {name === 'Maps' && <><path {...p} d="M12 20s-6-5.3-6-10a6 6 0 0 1 12 0c0 4.7-6 10-6 10z" /><circle cx="12" cy="10" r="2.2" fill="currentColor" /></>}
      {name === 'News' && <path {...p} d="M5 6h11v12H6a1 1 0 0 1-1-1zM16 9h3v8a1 1 0 0 1-2 0M8 9.5h5M8 12.5h5M8 15.5h3" />}
      {name === 'Weather' && <><circle cx="12" cy="12" r="3.6" fill="currentColor" /><path {...p} d="M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2M6 6l1.4 1.4M16.6 16.6 18 18M6 18l1.4-1.4M16.6 7.4 18 6" /></>}
      {name === 'Music' && <><path {...p} d="M10 17V7l8-1.8v10" /><circle cx="8" cy="17" r="2.2" fill="currentColor" /><circle cx="16" cy="15.2" r="2.2" fill="currentColor" /></>}
      {name === 'Notes' && <path {...p} d="M7 5.5h10a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-11a1 1 0 0 1 1-1zM9 9.5h6M9 12.5h6M9 15.5h4" />}
    </svg>
  )
}

function Chevron({ dir }: { dir: 'left' | 'right' }) {
  return (
    <svg width="9" height="14" viewBox="0 0 9 14" aria-hidden>
      <path d={dir === 'left' ? 'M7.5 1.5 2 7l5.5 5.5' : 'M1.5 1.5 7 7l-5.5 5.5'} stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function SearchGlyph() {
  return (
    <svg width="13" height="13" viewBox="0 0 13 13" aria-hidden className="shrink-0 text-ink-3">
      <circle cx="5.6" cy="5.6" r="4.2" stroke="currentColor" strokeWidth="1.5" fill="none" />
      <path d="m8.8 8.8 3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

function SunGlyph() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" className="mx-auto my-1" aria-hidden>
      <circle cx="9" cy="9" r="3.6" fill="#ffd60a" />
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i * Math.PI) / 4
        return <path key={i} d={`M${9 + Math.cos(a) * 5.6} ${9 + Math.sin(a) * 5.6}L${9 + Math.cos(a) * 7.6} ${9 + Math.sin(a) * 7.6}`} stroke="#ffd60a" strokeWidth="1.4" strokeLinecap="round" />
      })}
    </svg>
  )
}
