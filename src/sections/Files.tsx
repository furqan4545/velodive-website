import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Section } from '@/components/Section'
import { MacWindow } from '@/components/MacWindow'
import { useInView, useReducedMotionPref, reducedMotion, sleep, SPRING, SPRING_SNAPPY } from '@/lib/motion'
import { say, preload, stop as stopVoice, type LineKey } from '@/lib/voice'
import { track } from '@/lib/analytics'

/* ---------------- The files on this Mac ---------------- */

type Kind = 'pdf' | 'doc' | 'sheet' | 'image' | 'text' | 'zip'
type Line = { id: string; label: string; value: string }
type Doc = { name: string; place: string; day?: number; when?: string; size: string; from: string; title: string; lines: Line[] }

/** "Last month" is always last month, whenever the page is read. */
const lastMonth = (month: 'short' | 'long') => {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth() - 1, 1).toLocaleString('en-US', { month })
}

const DOCS = {
  bluebird: {
    name: 'Bluebird Invoice 1207.pdf', place: 'Old downloads in Software', when: 'Yesterday', size: '61 KB', from: 'Bluebird Studio', title: 'Invoice 1207',
    lines: [
      { id: 'from', label: 'From', value: 'Bluebird Studio, Lisbon' },
      { id: 'for', label: 'For', value: 'Team plan, December' },
      { id: 'due', label: 'Amount due', value: '$45.80 by January 6' },
    ],
  },
  rose14: {
    name: 'Rose Beauty Invoice 014.pdf', place: 'Rose Beauty in Clients', day: 12, size: '84 KB', from: 'You', title: 'Invoice 014',
    lines: [
      { id: 'to', label: 'To', value: 'Rose Beauty' },
      { id: 'for', label: 'For', value: 'Product photos' },
      { id: 'total', label: 'Total', value: '$640.00' },
    ],
  },
  rose15: {
    name: 'Rose Beauty Invoice 015.pdf', place: 'Rose Beauty in Clients', day: 26, size: '86 KB', from: 'You', title: 'Invoice 015',
    lines: [
      { id: 'to', label: 'To', value: 'Rose Beauty' },
      { id: 'for', label: 'For', value: 'Three short videos' },
      { id: 'total', label: 'Total', value: '$1,150.00' },
    ],
  },
  lumen: {
    name: 'Lumen Skincare Invoice.pdf', place: 'Lumen in Clients', day: 19, size: '79 KB', from: 'You', title: 'Invoice 009',
    lines: [
      { id: 'to', label: 'To', value: 'Lumen Skincare' },
      { id: 'for', label: 'For', value: 'Label design' },
      { id: 'total', label: 'Total', value: '$420.00' },
    ],
  },
  garage: {
    name: 'Garage Contract 2026.pdf', place: 'Home in Documents', when: 'Mar 3', size: '212 KB', from: 'Oak Street Garages', title: 'Garage rental contract',
    lines: [
      { id: 'space', label: 'Space', value: 'Number 14' },
      { id: 'rent', label: 'Rent', value: '$95 a month' },
      { id: 'until', label: 'Runs until', value: 'December 31' },
    ],
  },
  door: {
    name: 'Garage door manual.pdf', place: 'Downloads', when: 'Jun 18', size: '3.4 MB', from: 'Oak Street Garages', title: 'Garage door manual',
    lines: [
      { id: 'open', label: 'To open', value: 'Hold the button for 2 seconds' },
      { id: 'reset', label: 'To reset', value: 'Unplug it for a minute' },
      { id: 'battery', label: 'Remote', value: 'One CR2032 battery' },
    ],
  },
} satisfies Record<string, Doc>
type DocId = keyof typeof DOCS
const doc = (id: DocId): Doc => DOCS[id]
const kindOf = (name: string): Kind => {
  const e = name.split('.').pop()
  return e === 'pdf' ? 'pdf' : e === 'docx' || e === 'pages' ? 'doc' : e === 'xlsx' || e === 'csv' ? 'sheet' : e === 'jpg' || e === 'png' || e === 'heic' ? 'image' : e === 'zip' ? 'zip' : 'text'
}

/* Everything else that lies around, with the ones above scattered in between. */
const WALL: (DocId | string)[] = [
  'Boarding pass.pdf', 'Budget 2026.xlsx', 'rose14', 'IMG_2041.heic', 'Logo final.png', 'Notes.txt', 'Cover letter.docx',
  'Logo final 2.png', 'garage', 'Passport scan.jpg', 'Lasagna.pdf', 'Guest list.xlsx', 'lumen', 'Old site.zip',
  'Lease 2025.pdf', 'Team photo.jpg', 'Ideas.txt', 'Q3 numbers.xlsx', 'IMG_2077.heic', 'bluebird', 'Workout.pages',
  'door', 'Speech draft.docx', 'Logo final 3.png', 'Tax form.pdf', 'Packing list.txt', 'Wallpaper.jpg', 'Fonts.zip',
  'Resume.docx', 'Receipts.csv', 'IMG_1993.heic', 'rose15', 'Menu.pdf', 'Floor plan.png', 'Reading list.txt',
]
const isDoc = (n: string): n is DocId => n in DOCS

/* ---------------- What a visitor can ask ---------------- */

type AskId = 'due' | 'month' | 'typo'
type Ask = { id: AskId; words: string; found: DocId[]; says: string; line: LineKey }
const ASKS: Ask[] = [
  { id: 'due', words: 'Find the Bluebird invoice and tell me how much is due', found: ['bluebird'], says: '$45.80 is due on January 6.', line: 'file-due' },
  { id: 'month', words: 'Find last month’s invoice for the beauty client', found: ['rose15', 'rose14', 'lumen'], says: `I found 3 invoices from ${lastMonth('long')}. Which one do you mean?`, line: 'file-which' },
  { id: 'typo', words: 'Open the garage contrat', found: ['garage'], says: 'I couldn’t find files named “garage contrat”. Did you mean “Garage Contract 2026.pdf” in Home?', line: 'file-mean' },
]
type FollowId = 'from' | 'for'
const FOLLOW: { id: FollowId; words: string; says: string; line: LineKey }[] = [
  { id: 'from', words: 'Who is it from?', says: 'It’s from Bluebird Studio in Lisbon.', line: 'file-from' },
  { id: 'for', words: 'What is it for?', says: 'It’s for the Team plan in December.', line: 'file-for' },
]

type State = {
  ask: AskId
  words: string
  /** heard: the words are in. found: the files stand out, the card asks. reading: the file is open. said: the answer. */
  step: 'idle' | 'heard' | 'found' | 'reading' | 'said'
  says: string
  open: DocId | null
  mark: string | null
}
const IDLE: State = { ask: 'due', words: '', step: 'idle', says: '', open: null, mark: null }
/* With Reduce Motion the section rests on the finished first request. */
const FINISHED: State = { ask: 'due', words: ASKS[0].words, step: 'said', says: ASKS[0].says, open: 'bluebird', mark: 'due' }

/** "the second one", "2", "number three", "the last", or a word of its name. */
function choice(text: string, files: DocId[]): DocId | null {
  const t = text.toLowerCase()
  const n = [/\b(1|one|first|1st)\b/, /\b(2|two|second|2nd)\b/, /\b(3|three|third|3rd)\b/]
  if (files.length === 1 && /\b(yes|yeah|yep|sure|ok|okay|please|that)\b/.test(t)) return files[0]
  if (/\blast\b/.test(t)) return files[files.length - 1]
  for (const i of [1, 2, 0]) if (n[i].test(t) && files[i]) return files[i]
  const words = t.split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !['the', 'one', 'open', 'file', 'invoice', 'this'].includes(w))
  const hits = files.filter((f) => words.some((w) => doc(f).name.toLowerCase().includes(w)))
  return hits.length === 1 ? hits[0] : null
}

/* ---------------- The section ---------------- */

export function Files() {
  const box = useRef<HTMLDivElement>(null)
  const inView = useInView(box, 0.25)
  const rm = useReducedMotionPref()
  const [s, setS] = useState<State>(() => (reducedMotion() ? FINISHED : IDLE))
  const ctrl = useRef<AbortController | null>(null)
  const played = useRef(false)

  const run = useCallback((fn: (signal: AbortSignal) => Promise<void>) => {
    ctrl.current?.abort()
    const c = new AbortController()
    ctrl.current = c
    fn(c.signal).catch((e) => {
      if (!(e instanceof DOMException && e.name === 'AbortError')) throw e
    })
  }, [])
  useEffect(() => () => ctrl.current?.abort(), [])

  const ask = useCallback(
    (id: AskId, audible: boolean) =>
      run(async (signal) => {
        const a = ASKS.find((x) => x.id === id)!
        const quick = reducedMotion()
        stopVoice()
        if (audible) {
          track('demo_request', { request: `files ${id}`, how: 'picked' })
          preload([a.line, 'file-from', 'file-for'])
        }
        setS({ ...IDLE, ask: id, words: a.words, step: 'heard' })
        await sleep(quick ? 0 : 520, signal)
        if (a.id !== 'due') {
          setS((v) => ({ ...v, step: 'found', says: a.says }))
          if (audible) await say(a.line, { signal })
          return
        }
        // One file fits: it opens by itself, and the question is answered from what is in it.
        setS((v) => ({ ...v, step: 'reading' }))
        await sleep(quick ? 0 : 420, signal)
        setS((v) => ({ ...v, open: a.found[0] }))
        await sleep(quick ? 0 : 1300, signal)
        setS((v) => ({ ...v, step: 'said', says: a.says, mark: 'due' }))
        if (audible) await say(a.line, { signal })
      }),
    [run],
  )

  const pick = (id: DocId) => {
    track('demo_answer', { answer: 'file picked', request: `files ${s.ask}` })
    run(async (signal) => {
      stopVoice()
      setS((v) => ({ ...v, open: id }))
      await sleep(rm ? 0 : 240, signal)
      setS((v) => ({ ...v, step: 'said', says: `Opened “${doc(id).name}”.` }))
    })
  }

  const follow = (id: FollowId) => {
    const f = FOLLOW.find((x) => x.id === id)!
    run(async (signal) => {
      stopVoice()
      setS((v) => ({ ...v, words: f.words, step: 'reading' }))
      await sleep(rm ? 0 : 700, signal)
      setS((v) => ({ ...v, step: 'said', says: f.says, mark: id }))
      await say(f.line, { signal })
    })
  }

  // The first request plays itself once, silently, when the section comes into view.
  useEffect(() => {
    if (!inView || played.current || rm) return
    played.current = true
    ask('due', false)
  }, [inView, rm, ask])

  const a = ASKS.find((x) => x.id === s.ask)!
  const lit = s.step === 'idle' || s.step === 'heard' ? null : a.found

  return (
    <Section
      id="files"
      ground="snow"
      title="It finds your files and reads them"
      headClassName="max-w-[920px] lg:mb-8"
      lede="Say part of a name, a month, or what’s written inside. Searching 284,000 file names took 2 to 25 thousandths of a second on our Mac."
    >
      <div ref={box}>
        <div className="-mx-(--gutter) flex snap-x gap-2 overflow-x-auto scroll-px-(--gutter) px-(--gutter) pb-4 pt-1 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0" role="group" aria-label="Pick something to ask">
          {ASKS.map((x) => {
            const on = s.ask === x.id && s.step !== 'idle'
            return (
              <button
                key={x.id}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  played.current = true
                  ask(x.id, true)
                }}
                className={`press min-h-11 max-w-[78vw] shrink-0 snap-start rounded-2xl px-4 py-2 text-left text-[15px] font-medium leading-snug ring-1 lg:max-w-none ${
                  on ? 'bg-mist text-ink ring-[rgb(35_104_168/0.28)]' : 'bg-white text-ink ring-line [@media(hover:hover)]:hover:bg-mist'
                }`}
              >
                “{x.words}”
              </button>
            )
          })}
        </div>

        <div className="sky-ground relative grid grid-cols-[minmax(0,1fr)] gap-4 overflow-hidden rounded-[32px] p-3 shadow-(--shadow-soft) sm:p-5 lg:grid-cols-[minmax(0,410px)_minmax(0,1fr)] lg:gap-6 lg:p-7">
          <div className="flex min-h-[352px] flex-col justify-end lg:min-h-0 lg:self-center lg:justify-center">
            <Card s={s} ask={a} rm={rm} onPick={pick} onFollow={follow} />
          </div>
          <Mac lit={lit} open={s.open} mark={s.mark} rm={rm} />
        </div>
        <p className="sr-only" aria-live="polite">{s.step === 'found' || s.step === 'said' ? s.says : ''}</p>
      </div>
    </Section>
  )
}

/* ---------------- VeloDive's card, as in the app ---------------- */

function Card({ s, ask, rm, onPick, onFollow }: { s: State; ask: Ask; rm: boolean; onPick: (id: DocId) => void; onFollow: (id: FollowId) => void }) {
  const [text, setText] = useState('')
  const [lost, setLost] = useState(false)
  useEffect(() => {
    setText('')
    setLost(false)
  }, [s.ask, s.step])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const f = choice(text, ask.found)
    if (f) onPick(f)
    else setLost(true)
  }

  const list = s.step === 'found'
  const files = s.step === 'said' ? (s.open ? [s.open] : []) : list ? ask.found : []
  const title = s.step === 'heard' ? 'Got it' : s.step === 'reading' ? (s.open ? `Reading “${doc(s.open).name}”` : 'Found it') : s.says

  return (
    <div className="rounded-[26px] bg-[linear-gradient(135deg,#eef4f9,#f8f8f6_60%,#f1eff5)] p-4 shadow-[0_1px_0_rgb(255_255_255/0.8)_inset,0_0_0_1px_rgb(19_32_58/0.08),0_14px_36px_-10px_rgb(19_32_58/0.28)]">
      {s.step === 'idle' ? (
        <p className="py-3 text-[15px] font-medium text-ink-2">Pick something to ask.</p>
      ) : (
        <>
          <motion.p
            key={s.words}
            className="ml-auto w-fit max-w-[92%] rounded-[18px] bg-cloud px-4 py-2 text-[15px] leading-snug text-ink"
            style={{ transformOrigin: '100% 50%' }}
            initial={rm ? false : { opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={SPRING_SNAPPY}
          >
            <span className="sr-only">You said: </span>
            {s.words}
          </motion.p>

          <div className="mt-4 flex items-start gap-3.5 px-0.5">
            <Dot step={s.step} asks={list} />
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.p
                key={title}
                className={`min-w-0 flex-1 text-[16px] leading-[1.4] text-ink ${s.step === 'said' ? '' : 'font-semibold'}`}
                initial={rm ? false : { opacity: 0, y: 6, filter: 'blur(2px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, transition: { duration: 0.08 } }}
                transition={SPRING_SNAPPY}
              >
                {title}
              </motion.p>
            </AnimatePresence>
          </div>

          {files.length > 0 && (
            <ol className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-1.5" aria-label={list ? 'The files it found' : 'The file it opened'}>
              {files.map((id, i) => (
                <motion.li
                  key={id}
                  initial={rm ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ ...SPRING_SNAPPY, delay: rm ? 0 : i * 0.04 }}
                >
                  <Row id={id} n={list ? i + 1 : undefined} onClick={list ? () => onPick(id) : undefined} />
                </motion.li>
              ))}
            </ol>
          )}

          {list && (
            <form onSubmit={submit} className="mt-3 flex items-center gap-2">
              <input
                value={text}
                onChange={(e) => {
                  setText(e.target.value)
                  setLost(false)
                }}
                aria-label="Type which file you mean"
                aria-describedby={lost ? 'files-lost' : undefined}
                placeholder={ask.found.length > 1 ? 'Try “the second one”' : 'Try “yes”'}
                autoComplete="off"
                enterKeyHint="send"
                className="h-11 min-w-0 flex-1 rounded-[14px] bg-white px-3.5 text-[16px] text-ink ring-1 ring-[rgb(19_32_58/0.28)] placeholder:text-ink-3 focus-visible:outline-offset-1 sm:text-[15px]"
              />
              <button type="submit" disabled={!text.trim()} className="press h-11 rounded-full bg-deep px-5 text-[15px] font-semibold text-white disabled:bg-[rgb(35_104_168/0.16)] disabled:text-ink-2">
                Send
              </button>
            </form>
          )}
          {lost && <p id="files-lost" role="status" className="mt-2 px-1 text-[13px] text-ink-2">{ask.found.length > 1 ? 'Say a number, or a word from its name.' : 'Say yes, or press the file.'}</p>}

          {s.step === 'said' && s.open === 'bluebird' && (
            <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Ask more about this file">
              {FOLLOW.filter((f) => f.words !== s.words).map((f) => (
                <button key={f.id} type="button" onClick={() => onFollow(f.id)} className="press min-h-11 rounded-full bg-white px-4 text-[15px] font-medium text-deep-2 ring-1 ring-[rgb(35_104_168/0.3)] [@media(hover:hover)]:hover:bg-mist">
                  {f.words}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}

function Row({ id, n, onClick }: { id: DocId; n?: number; onClick?: () => void }) {
  const d = doc(id)
  const inside: ReactNode = (
    <>
      {n != null && <span className="num w-3 shrink-0 text-center text-[14px] font-semibold text-ink-2">{n}</span>}
      <Sheet kind="pdf" className="h-8 w-[26px] shrink-0" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-semibold leading-tight text-ink">{d.name}</span>
        <span className="mt-0.5 block truncate text-[13px] leading-tight text-ink-2">
          {d.place.split(' in ')[0]}<span className="hidden sm:inline">{d.place.slice(d.place.split(' in ')[0].length)}</span> · {d.when ?? `${lastMonth('short')} ${d.day}`} · {d.size}
        </span>
      </span>
    </>
  )
  const look = 'flex min-h-[54px] w-full items-center gap-3 rounded-[14px] bg-[rgb(19_32_58/0.055)] px-3 py-2 text-left'
  return onClick ? (
    <button type="button" onClick={onClick} className={`press ${look} [@media(hover:hover)]:hover:bg-[rgb(35_104_168/0.13)]`}>{inside}</button>
  ) : (
    <div className={look}>{inside}</div>
  )
}

function Dot({ step, asks }: { step: State['step']; asks: boolean }) {
  const done = step === 'said'
  return (
    <span className={`mt-px grid size-[22px] shrink-0 place-items-center rounded-full text-white ${done ? 'bg-go' : asks ? 'bg-[#5b93cf]' : 'bg-[#86a9dc] bg-[linear-gradient(145deg,#72b5ec,#9a93c4)]'}`} aria-hidden>
      {done ? (
        <svg width="12" height="12" viewBox="0 0 20 20"><path d="m4 10.5 4 4 8-9" stroke="currentColor" strokeWidth="2.8" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      ) : asks ? (
        <span className="text-[13px] font-bold leading-none">?</span>
      ) : (
        <span className="relative block size-3 animate-[vd-spin_0.9s_steps(8)_infinite]">
          {Array.from({ length: 8 }, (_, i) => (
            <span key={i} className="absolute left-[5.4px] top-0 h-[3.6px] w-[1.4px] origin-[0.7px_6px] rounded-full bg-current" style={{ transform: `rotate(${i * 45}deg)`, opacity: 0.25 + (i / 8) * 0.75 }} />
          ))}
        </span>
      )}
    </span>
  )
}

/* ---------------- The Mac: every file, then only the ones that fit, then the one that opens ---------------- */

function Mac({ lit, open, mark, rm }: { lit: DocId[] | null; open: DocId | null; mark: string | null; rm: boolean }) {
  const body = useRef<HTMLDivElement>(null)
  const [from, setFrom] = useState('50% 50%')

  // The page grows out of its own icon.
  useEffect(() => {
    const el = open && body.current?.querySelector<HTMLElement>(`[data-file="${open}"]`)
    if (!el || !body.current) return
    const a = body.current.getBoundingClientRect()
    const r = el.getBoundingClientRect()
    setFrom(`${Math.round(r.left - a.left + r.width / 2)}px ${Math.round(r.top - a.top + r.height / 2)}px`)
  }, [open])

  return (
    <MacWindow title="This Mac" className="h-[400px] sm:h-[480px] lg:h-[520px]" bodyClassName="overflow-hidden" aria-label="The files on this Mac">
      <div ref={body} className="absolute inset-0">
        <ul className="grid h-full grid-cols-4 content-between gap-x-1 overflow-hidden px-3 py-4 sm:grid-cols-5 sm:px-5 sm:py-6 lg:grid-cols-7" aria-hidden>
          {WALL.map((n, i) => {
            const name = isDoc(n) ? doc(n).name : n
            const on = !lit || (isDoc(n) && lit.includes(n))
            // Small windows show fewer files, never fewer of the ones that matter.
            const hide = isDoc(n) ? '' : i % 7 === 0 || i % 7 === 5 ? 'max-lg:hidden' : i % 7 === 3 || i % 7 === 6 ? 'max-sm:hidden' : ''
            return (
              <li
                key={n}
                data-file={isDoc(n) ? n : undefined}
                className={`flex min-w-0 flex-col items-center gap-1.5 transition-[opacity,transform] duration-200 ease-(--ease-out) ${hide} ${on ? 'opacity-100' : 'opacity-[0.16]'} ${lit && on ? 'scale-[1.06]' : ''}`}
              >
                <Sheet kind={kindOf(name)} className={`h-[42px] w-[34px] transition-shadow duration-200 ${lit && on ? 'drop-shadow-[0_6px_10px_rgb(35_104_168/0.35)]' : ''}`} />
                <span className={`line-clamp-2 w-full rounded-[5px] px-1 text-center text-[11px] leading-[1.3] [overflow-wrap:anywhere] ${lit && on ? 'bg-deep font-medium text-white' : 'text-ink-2'} ${open ? 'opacity-0' : ''} transition-opacity duration-150`}>{name}</span>
              </li>
            )
          })}
        </ul>

        <AnimatePresence>
          {open && (
            <motion.div
              key={open}
              className="absolute inset-x-3 bottom-3 top-3 sm:inset-x-[9%] sm:bottom-6 sm:top-6 lg:inset-x-[14%]"
              style={{ transformOrigin: rm ? undefined : from }}
              initial={rm ? false : { opacity: 0, scale: 0.4 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.12 } }}
              transition={SPRING}
            >
              <Page d={doc(open)} mark={mark} rm={rm} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MacWindow>
  )
}

function Page({ d, mark, rm }: { d: Doc; mark: string | null; rm: boolean }) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-[14px] bg-white px-5 py-6 shadow-(--shadow-window) ring-1 ring-[rgb(19_32_58/0.10)] sm:px-9 sm:py-9" aria-label={d.name}>
      <p className="text-[13px] font-medium text-ink-2">{d.from}</p>
      <h3 className="h3 mt-1 text-[clamp(1.4rem,1.1rem+1vw,1.9rem)] text-ink">{d.title}</h3>
      <dl className="mt-6 grid gap-1 sm:mt-8">
        {d.lines.map((l) => {
          const on = mark === l.id
          return (
            <div key={l.id} className="relative flex flex-wrap items-baseline justify-between gap-x-4 px-2 py-2.5 sm:py-3">
              {on && (
                <motion.span
                  layoutId="vd-file-mark"
                  className="absolute inset-0 rounded-[10px] bg-cloud"
                  initial={rm ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={rm ? { duration: 0 } : SPRING}
                  aria-hidden
                />
              )}
              <dt className="relative text-[14px] text-ink-2">{l.label}</dt>
              <dd className={`num relative text-[16px] text-ink ${on ? 'font-semibold' : ''}`}>{l.value}</dd>
            </div>
          )
        })}
      </dl>
      <div className="mt-auto hidden gap-2 pt-6 sm:grid" aria-hidden>
        {[92, 100, 64].map((w) => (
          <span key={w} className="h-[7px] rounded-full bg-[rgb(19_32_58/0.07)]" style={{ width: `${w}%` }} />
        ))}
      </div>
    </article>
  )
}

/** A file's icon: a white sheet with a folded corner, and what kind of thing it holds. */
function Sheet({ kind, className = '' }: { kind: Kind; className?: string }) {
  const c = '#8fa3bf'
  return (
    <svg viewBox="0 0 34 42" className={className} aria-hidden>
      <path d="M4 .75h17.2L33.25 12.8V38a3.25 3.25 0 0 1-3.25 3.25H4A3.25 3.25 0 0 1 .75 38V4A3.25 3.25 0 0 1 4 .75Z" fill="#fff" stroke="rgb(19 32 58 / 0.2)" strokeWidth="1" />
      <path d="M21.2.75V9.5a3.3 3.3 0 0 0 3.3 3.3h8.75" fill="#eef3f8" stroke="rgb(19 32 58 / 0.2)" strokeWidth="1" />
      {kind === 'pdf' && (
        <>
          <rect x="6" y="18" width="9" height="8" rx="1" fill={c} />
          <path d="M18 19.5h10M18 24.5h10M6 30.5h22M6 35h14" stroke={c} strokeWidth="1.8" strokeLinecap="round" />
        </>
      )}
      {(kind === 'doc' || kind === 'text') && <path d={kind === 'doc' ? 'M6 19h22M6 24.3h22M6 29.6h22M6 35h13' : 'M6 19h18M6 24.3h22M6 29.6h12'} stroke={c} strokeWidth="1.8" strokeLinecap="round" />}
      {kind === 'sheet' && <path d="M6 18.5h22v17H6zM6 24.2h22M6 29.8h22M13.5 18.5v17" stroke={c} strokeWidth="1.5" fill="none" strokeLinejoin="round" />}
      {kind === 'image' && (
        <>
          <rect x="6" y="17.5" width="22" height="18" rx="2" fill="#d7e6f4" />
          <path d="m6.5 33 6.5-7 5 5 3-3 6.5 6.2a2 2 0 0 1-1.5.8H8a2 2 0 0 1-1.5-2Z" fill={c} />
          <circle cx="22.5" cy="22.3" r="2" fill="#fff" />
        </>
      )}
      {kind === 'zip' && <path d="M17 4v4M17 11v4M17 18v4M14 26h6v7h-6z" stroke={c} strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  )
}
