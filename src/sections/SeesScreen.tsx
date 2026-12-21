import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Section } from '@/components/Section'
import { MacWindow } from '@/components/MacWindow'
import { AiCursor, type CursorState } from '@/components/AiCursor'
import { HudPill } from '@/components/HudPill'
import { MarkGlyph } from '@/components/Mark'
import { GlassTabs } from '@/components/liquid-glass'
import { Switch } from '@/components/liquid-glass/controls/Switch'
import { useInView, useReducedMotionPref, reducedMotion, sleep, SPRING, SPRING_SNAPPY } from '@/lib/motion'

/* ------------------------------------------------------------------ */
/* What VeloDive gets each step, in the app's own format:               */
/* `#12 button "Reply"`, `#16 textfield "To" = "Maya"`.                  */
/* ------------------------------------------------------------------ */

type Id = 'search' | 'maya' | 'rent' | 'reply' | 'forward' | 'archive' | 'to' | 'body' | 'send'
type Row = 'maya' | 'rent'
const EL: Record<Id, { n: number; role: string; title: string }> = {
  search: { n: 3, role: 'searchfield', title: 'Search' },
  maya: { n: 6, role: 'row', title: 'Maya' },
  rent: { n: 7, role: 'row', title: 'Studio Rent' },
  reply: { n: 12, role: 'button', title: 'Reply' },
  forward: { n: 13, role: 'button', title: 'Forward' },
  archive: { n: 14, role: 'button', title: 'Archive' },
  to: { n: 16, role: 'textfield', title: 'To' },
  body: { n: 17, role: 'textarea', title: 'Message' },
  send: { n: 18, role: 'button', title: 'Send' },
}
const READ1: Id[] = ['search', 'maya', 'rent', 'reply', 'forward', 'archive']
const READ2: Id[] = [...READ1, 'to', 'body', 'send']
const SENDER: Record<Row, string> = { maya: 'Maya', rent: 'Studio Rent' }
const REPLY = 'I’m in. See you Friday.'

const describe = (id: Id, row: Row) => {
  const e = EL[id]
  return `${e.role} "${e.title}"${id === 'to' ? ` = "${SENDER[row]}"` : ''}`
}

type MailState = {
  read: Id[]
  readKey: number
  focus: Id | null
  row: Row
  compose: boolean
  body: string
  search: string
  ask: boolean
  answer: 'send' | 'cancel' | null
  sent: boolean
}
const START: MailState = { read: [], readKey: 0, focus: null, row: 'maya', compose: false, body: '', search: '', ask: false, answer: null, sent: false }
/* Reduced motion rests here: the reply typed, every item tagged, VeloDive asking before Send. */
const FINISHED: MailState = { ...START, read: READ2, readKey: 1, focus: 'send', compose: true, body: REPLY, ask: true }

type Line = { id: number; kind: 'ai' | 'note' | 'ask'; text: string; shown: number }
const done = (id: number, kind: Line['kind'], text: string): Line => ({ id, kind, text, shown: text.length })
const FINISHED_LOG: Line[] = [
  done(-6, 'note', 'Gets a picture of Mail and 6 items'),
  done(-5, 'ai', 'press #12'),
  done(-4, 'note', 'Reads Mail again: 9 items'),
  done(-3, 'ai', `type #17 "${REPLY}"`),
  done(-2, 'ai', 'press #18'),
  done(-1, 'ask', 'Asks first: “Send this email to Maya?”'),
]

/* ------------------------------------------------------------------ */
/* The AI cursor, placed on a control by its data-t name.              */
/* ------------------------------------------------------------------ */

function useStageCursor(stage: RefObject<HTMLDivElement | null>) {
  const [cur, setCur] = useState<CursorState>({ x: 40, y: 40, visible: false, clicks: 0 })
  const last = useRef<{ t: string; fx: number; fy: number } | null>(null)
  const place = useCallback(
    (t: string, fx = 0.5, fy = 0.62) => {
      const s = stage.current
      const el = s?.querySelector<HTMLElement>(`[data-t="${t}"]`)
      if (!s || !el) return
      const a = s.getBoundingClientRect()
      const r = el.getBoundingClientRect()
      last.current = { t, fx, fy }
      setCur((c) => ({ ...c, visible: true, x: r.left - a.left + r.width * fx, y: r.top - a.top + r.height * fy }))
    },
    [stage],
  )
  useEffect(() => {
    const s = stage.current
    if (!s) return
    const ro = new ResizeObserver(() => {
      const l = last.current
      if (l) place(l.t, l.fx, l.fy)
    })
    ro.observe(s)
    return () => ro.disconnect()
  }, [stage, place])
  const click = useCallback(() => setCur((c) => ({ ...c, clicks: c.clicks + 1 })), [])
  const hide = useCallback(() => {
    last.current = null
    setCur((c) => ({ ...c, visible: false }))
  }, [])
  return { cur, place, click, hide }
}

/* ------------------------------------------------------------------ */
/* Tags: what VeloDive sees, laid on the window.                       */
/* ------------------------------------------------------------------ */

const TagCtx = createContext<{ show: boolean; read: Id[]; readKey: number; focus: Id | null; row: Row; rm: boolean }>({
  show: false,
  read: [],
  readKey: 0,
  focus: null,
  row: 'maya',
  rm: false,
})

function Tag({ id, side = 'left' }: { id: Id; side?: 'left' | 'right' }) {
  const { show, read, readKey, focus, row, rm } = useContext(TagCtx)
  const i = read.indexOf(id)
  const on = show && i >= 0
  const open = focus === id
  return (
    <AnimatePresence>
      {on && (
        <motion.span
          key={readKey}
          aria-hidden
          className={`pointer-events-none absolute -top-[15px] ${open ? 'z-30' : 'z-20'} flex h-[19px] items-center whitespace-nowrap rounded-[6px] bg-deep px-1.5 font-mono text-[10.5px] font-semibold leading-none text-white shadow-[0_2px_6px_rgb(19_32_58/0.28)] ${side === 'right' ? 'right-1' : 'left-1'}`}
          initial={rm ? false : { opacity: 0, scale: 0.9, y: 3 }}
          animate={{ opacity: focus && !open && !rm ? 0 : 1, scale: 1, y: 0, transition: { ...SPRING_SNAPPY, delay: rm || focus ? 0 : 0.05 + i * 0.045 } }}
          exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.14 } }}
          style={{ transformOrigin: side === 'right' ? 'bottom right' : 'bottom left' }}
        >
          #{EL[id].n}
          <AnimatePresence initial={false}>
            {open && (
              <motion.span
                className="overflow-hidden font-medium"
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: 'auto', opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={SPRING_SNAPPY}
              >
                <span className="pl-1.5">{describe(id, row)}</span>
              </motion.span>
            )}
          </AnimatePresence>
        </motion.span>
      )}
    </AnimatePresence>
  )
}

/** A control in the mock window: a real button, so the visitor can press it and see the line the AI writes for it. */
function Control({ id, onPick, className, children, side, label, wrap = '' }: { id: Id; onPick: (id: Id) => void; className: string; children: ReactNode; side?: 'left' | 'right'; label: string; wrap?: string }) {
  const { show, read, focus } = useContext(TagCtx)
  const tagged = show && read.includes(id)
  return (
    <span className={`relative flex min-w-0 ${wrap}`}>
      <button
        type="button"
        data-t={id}
        onClick={() => onPick(id)}
        aria-label={`${label}: show the line the AI writes for #${EL[id].n}`}
        className={`press relative min-w-0 before:absolute before:-inset-2 before:content-[''] transition-[box-shadow,background-color,transform] duration-200 ${className} ${
          focus === id ? 'shadow-[0_0_0_2px_rgb(114_181_236/0.9)]' : tagged ? 'shadow-[0_0_0_1.5px_rgb(35_104_168/0.32)]' : ''
        }`}
      >
        {children}
      </button>
      <Tag id={id} side={side} />
    </span>
  )
}

/* ------------------------------------------------------------------ */
/* The mock Mail window.                                               */
/* ------------------------------------------------------------------ */

const MESSAGE: Record<Row, { subject: string; body: string; time: string; preview: string }> = {
  maya: { subject: 'Dinner on Friday?', body: 'We’re booking a table for six at 8 on Friday. Are you coming?', time: '9:41', preview: 'We’re booking a table for six…' },
  rent: { subject: 'Your receipt', body: 'Thanks, we got your payment for December. See you at the studio.', time: 'Mon', preview: 'Thanks, we got your payment.' },
}

function MailWindow({ m, onPick }: { m: MailState; onPick: (id: Id) => void }) {
  const msg = MESSAGE[m.row]
  return (
    <MacWindow
      aria-label="Mail, with what VeloDive sees"
      title="Inbox"
      className="h-full w-full"
      bodyClassName="flex @container"
      toolbar={
        <div className="flex h-12 items-center gap-2 px-3">
          <Control
            id="search"
            label="Search"
            onPick={onPick}
            className="flex h-7 w-[150px] max-w-full items-center gap-1.5 rounded-[8px] bg-[rgb(19_32_58/0.06)] px-2 text-left text-[12px] text-ink-2"
          >
            <svg width="12" height="12" viewBox="0 0 13 13" aria-hidden className="shrink-0">
              <circle cx="5.6" cy="5.6" r="4.2" stroke="currentColor" strokeWidth="1.5" fill="none" />
              <path d="m8.8 8.8 3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <span className={`truncate ${m.search ? 'text-ink' : ''}`}>{m.search || 'Search'}</span>
          </Control>
          <div className="ml-auto flex items-center gap-2">
            {(['reply', 'forward', 'archive'] as const).map((id) => (
              <Control
                key={id}
                id={id}
                label={EL[id].title}
                side={id === 'archive' ? 'right' : 'left'}
                onPick={onPick}
                className="h-7 rounded-[7px] bg-white px-2.5 text-[12px] font-medium text-ink-2 ring-1 ring-[rgb(19_32_58/0.1)]"
              >
                {EL[id].title}
              </Control>
            ))}
          </div>
        </div>
      }
    >
      <div className="hidden w-[38%] max-w-[210px] shrink-0 border-r border-[rgb(19_32_58/0.07)] bg-[#fafbfc] pt-1 text-[12px] @md:block">
        {(['maya', 'rent'] as const).map((r) => (
          <div key={r} className="px-1.5 py-1">
            <Control
              id={r}
              label={`${SENDER[r]}’s email`}
              onPick={onPick}
              className={`block w-full rounded-[8px] px-2.5 py-2 text-left ${m.row === r ? 'bg-[rgb(114_181_236/0.18)]' : ''}`}
            >
              <span className="flex justify-between gap-2 font-semibold text-ink">
                {SENDER[r]} <span className="font-normal text-ink-2">{MESSAGE[r].time}</span>
              </span>
              <span className="block truncate text-ink">{MESSAGE[r].subject}</span>
              <span className="block truncate text-ink-2">{MESSAGE[r].preview}</span>
            </Control>
          </div>
        ))}
      </div>

      <div className="relative min-w-0 flex-1 px-5 pt-4 text-[13px]">
        <p className="font-semibold text-ink">{SENDER[m.row]}</p>
        <p className="text-[12px] text-ink-2">To: you · {msg.subject}</p>
        <p className="mt-3 max-w-[40ch] leading-relaxed text-ink">{msg.body}</p>

        <AnimatePresence>
          {m.compose && (
            <motion.div
              className="absolute inset-x-3 bottom-3 rounded-[12px] bg-white px-3 pb-3 pt-2.5 shadow-[0_14px_36px_-10px_rgb(19_32_58/0.34)] ring-1 ring-[rgb(19_32_58/0.1)]"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10, transition: { duration: 0.18 } }}
              transition={SPRING}
            >
              <div className="flex items-center gap-2 border-b border-[rgb(19_32_58/0.07)] pb-2 text-[12px] text-ink-2">
                <span>To:</span>
                <Control id="to" label="The To field" onPick={onPick} className="rounded-[6px] bg-[rgb(114_181_236/0.16)] px-2 py-0.5 text-[12px] font-medium text-ink">
                  {SENDER[m.row]}
                </Control>
                <span className="ml-auto truncate">Re: {msg.subject}</span>
              </div>
              <div className="mt-2 flex items-end gap-3">
                <Control id="body" label="The message" onPick={onPick} wrap="flex-1" className="block min-h-[44px] w-full rounded-[6px] px-1.5 py-1 text-left text-[13px] leading-snug text-ink">
                  {m.body}
                  <span className="ml-px inline-block h-[1.05em] w-[1.5px] translate-y-[2px] animate-[vd-caret_1s_steps(1)_infinite] bg-deep" aria-hidden />
                </Control>
                <Control id="send" label="Send" side="right" onPick={onPick} className="h-7 shrink-0 rounded-[7px] bg-deep px-3 text-[12px] font-semibold text-white">
                  Send
                </Control>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {m.sent && (
            <motion.p
              className="absolute bottom-4 left-5 right-5 truncate rounded-full bg-[rgb(52_199_89/0.14)] px-3 py-1.5 text-[12px] font-semibold text-[#1f7a3a]"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={SPRING_SNAPPY}
            >
              {m.body ? `Sent: “${m.body}”` : 'Sent'}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </MacWindow>
  )
}

/* ------------------------------------------------------------------ */
/* The log: what the AI reads, and what it writes back.                */
/* ------------------------------------------------------------------ */

function Log({ m, log, rm }: { m: MailState; log: Line[]; rm: boolean }) {
  return (
    <div className="flex h-full min-h-[380px] flex-col overflow-hidden rounded-(--radius-window) bg-night text-white shadow-(--shadow-window) ring-1 ring-white/10">
      <div className="flex h-9 shrink-0 items-center justify-between gap-3 border-b border-white/10 px-4 text-[12px] font-semibold text-white/70">
        <span>What the AI reads</span>
        <span className="num font-medium text-white/60">{m.read.length ? `a picture + ${m.read.length} items` : 'waiting'}</span>
      </div>
      <ul key={m.readKey} className="shrink-0 px-2.5 py-2.5 font-mono text-[12px] leading-[20px]" aria-label="The list of items VeloDive gets">
        {m.read.length === 0 && <li className="px-1.5 text-white/55">Nothing yet</li>}
        {m.read.map((id, i) => (
          <motion.li
            key={id}
            className={`truncate rounded-[6px] px-1.5 transition-colors duration-200 ${m.focus === id ? 'bg-white/12' : ''}`}
            initial={rm ? false : { opacity: 0, x: -4 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ ...SPRING_SNAPPY, delay: rm ? 0 : 0.05 + i * 0.045 }}
          >
            <span className="text-[#9fcdf3]">#{EL[id].n}</span> <span className="text-white/60">{EL[id].role}</span>{' '}
            <span className="text-white/90">"{EL[id].title}"</span>
            {id === 'to' && <span className="text-white/60"> = "{SENDER[m.row]}"</span>}
          </motion.li>
        ))}
      </ul>
      <div className="flex h-9 shrink-0 items-center border-y border-white/10 px-4 text-[12px] font-semibold text-white/70">What the AI writes</div>
      <div className="flex min-h-[150px] flex-1 flex-col justify-end gap-1.5 overflow-hidden px-4 py-3">
        {log.map((l) => (
          <motion.p
            key={l.id}
            layout="position"
            initial={rm ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={SPRING_SNAPPY}
            className={l.kind === 'ai' ? 'break-words font-mono text-[13px] leading-[20px] text-white' : 'flex items-center gap-2 text-[12.5px] leading-[20px] text-white/65'}
          >
            {l.kind !== 'ai' && (l.kind === 'ask' ? <span className="size-2 shrink-0 rounded-full bg-[#ff9f0a]" aria-hidden /> : <MarkGlyph className="size-3 shrink-0 text-[#9fcdf3]" />)}
            {l.text.slice(0, l.shown)}
            {l.kind === 'ai' && l.shown < l.text.length && <span className="ml-px inline-block h-[1em] w-[7px] translate-y-[2px] bg-white/80" aria-hidden />}
          </motion.p>
        ))}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* The Mail demo: plays itself, hands over on the first press.         */
/* ------------------------------------------------------------------ */

function MailDemo() {
  const rm = useReducedMotionPref()
  const rmRef = useRef(rm)
  rmRef.current = rm
  const box = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const inView = useInView(box, 0.35)
  const [show, setShow] = useState(true)
  const [autoplay, setAutoplay] = useState(true)
  const [m, setM] = useState<MailState>(() => (reducedMotion() ? FINISHED : START))
  const ms = useRef(m)
  ms.current = m
  const [log, setLog] = useState<Line[]>(() => (reducedMotion() ? FINISHED_LOG : []))
  const [said, setSaid] = useState('')
  const { cur, place, click, hide } = useStageCursor(stage)
  const lid = useRef(0)
  const manual = useRef<AbortController | null>(null)

  const patch = useCallback((p: Partial<MailState> | ((s: MailState) => Partial<MailState>)) => {
    setM((s) => {
      const n = { ...s, ...(typeof p === 'function' ? p(s) : p) }
      ms.current = n
      return n
    })
  }, [])
  const t = (ms_: number) => (rmRef.current ? 0 : ms_)

  const say = useCallback((kind: Line['kind'], text: string) => {
    const id = ++lid.current
    setLog((l) => [...l.slice(-7), done(id, kind, text)])
    setSaid(text)
  }, [])

  const write = async (text: string, signal: AbortSignal) => {
    const id = ++lid.current
    setLog((l) => [...l.slice(-7), { id, kind: 'ai', text, shown: rmRef.current ? text.length : 0 }])
    if (!rmRef.current) {
      for (let i = 1; i <= text.length; i++) {
        await sleep(24, signal)
        setLog((l) => l.map((x) => (x.id === id ? { ...x, shown: i } : x)))
      }
    }
    setSaid(text)
    await sleep(t(240), signal)
  }

  const act = async (id: Id, signal: AbortSignal) => {
    patch({ focus: id })
    place(id, id === 'body' ? 0.12 : 0.5, 0.62)
    await sleep(t(640), signal)
    click()
    await sleep(t(200), signal)
  }

  const typeInto = async (key: 'body' | 'search', text: string, signal: AbortSignal) => {
    for (let i = 1; i <= text.length; i++) {
      patch({ [key]: text.slice(0, i) })
      if (!rmRef.current) await sleep(55, signal)
    }
  }

  const reread = (read: Id[], what: string) => {
    patch((s) => ({ read, readKey: s.readKey + 1, focus: null }))
    say('note', what)
  }

  const answerSteps = async (a: 'send' | 'cancel', signal: AbortSignal) => {
    patch({ answer: a })
    await sleep(t(280), signal)
    if (a === 'send') {
      patch({ ask: false, answer: null, compose: false, sent: true, focus: null })
      say('note', 'You said Send, so it sent')
      await sleep(t(500), signal)
      await write(`done "Replied to ${SENDER[ms.current.row]}"`, signal)
    } else {
      patch({ ask: false, answer: null, focus: null })
      say('note', 'You said Cancel. Nothing was sent')
    }
  }

  // The demo plays itself while it is on screen, in a loop, until the visitor presses something.
  useEffect(() => {
    if (rm || !inView || !autoplay) return
    const c = new AbortController()
    const signal = c.signal
    manual.current?.abort()
    ;(async () => {
      for (;;) {
        setLog([])
        patch({ ...START, readKey: ms.current.readKey + 1 })
        hide()
        await sleep(700, signal)
        reread(READ1, 'Gets a picture of Mail and 6 items')
        await sleep(1200, signal)
        await write('press #12', signal)
        await act('reply', signal)
        patch({ compose: true, focus: null })
        await sleep(650, signal)
        reread(READ2, 'Reads Mail again: 9 items')
        await sleep(1200, signal)
        await write(`type #17 "${REPLY}"`, signal)
        await act('body', signal)
        await typeInto('body', REPLY, signal)
        await sleep(350, signal)
        await write('press #18', signal)
        await act('send', signal)
        patch({ ask: true })
        say('ask', 'Asks first: “Send this email to Maya?”')
        await sleep(2600, signal)
        await answerSteps('send', signal)
        await sleep(700, signal)
        hide()
        await sleep(2600, signal)
      }
    })().catch(() => {})
    return () => c.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rm, inView, autoplay])

  // Under reduced motion the demo rests on its finished still.
  useEffect(() => {
    if (!rm) return
    manual.current?.abort()
    setM(FINISHED)
    ms.current = FINISHED
    setLog(FINISHED_LOG)
    const r = requestAnimationFrame(() => place('send', 0.5, 0.62))
    return () => cancelAnimationFrame(r)
  }, [rm, place])

  /** The visitor's press: stop the demo, finish any half-typed line, and take over from here. */
  const takeOver = () => {
    setAutoplay(false)
    manual.current?.abort()
    const c = new AbortController()
    manual.current = c
    setLog((l) => l.map((x) => ({ ...x, shown: x.text.length })))
    if (!ms.current.read.length) patch((s) => ({ read: s.compose ? READ2 : READ1, readKey: s.readKey + 1 }))
    return c.signal
  }

  const onPick = (id: Id) => {
    const signal = takeOver()
    ;(async () => {
      const s = ms.current
      const n = EL[id].n
      if (s.ask && id !== 'send') patch({ ask: false })
      switch (id) {
        case 'reply':
          await write(`press #${n}`, signal)
          await act('reply', signal)
          if (!ms.current.compose) {
            patch({ compose: true, sent: false, body: '' })
            await sleep(t(500), signal)
            reread(READ2, 'Reads Mail again: 9 items')
          }
          break
        case 'maya':
        case 'rent':
          await write(`press #${n}`, signal)
          await act(id, signal)
          if (ms.current.row !== id || ms.current.compose) {
            patch({ row: id, compose: false, sent: false, body: '' })
            await sleep(t(400), signal)
            reread(READ1, 'Reads Mail again: 6 items')
          }
          break
        case 'search':
          await write(`type #${n} "Maya"`, signal)
          await act('search', signal)
          await typeInto('search', 'Maya', signal)
          break
        case 'to':
          await write(`type #${n} "${SENDER[s.row]}"`, signal)
          await act('to', signal)
          break
        case 'body':
          await write(`type #${n} "${REPLY}"`, signal)
          await act('body', signal)
          patch({ body: '' })
          await typeInto('body', REPLY, signal)
          break
        case 'send':
          await write(`press #${n}`, signal)
          await act('send', signal)
          patch({ ask: true })
          say('ask', `Asks first: “Send this email to ${SENDER[ms.current.row]}?”`)
          return
        default:
          await write(`press #${n}`, signal)
          await act(id, signal)
      }
      await sleep(t(900), signal)
      patch({ focus: null })
    })().catch(() => {})
  }

  const onAnswer = (a: 'send' | 'cancel') => {
    const signal = takeOver()
    answerSteps(a, signal).catch(() => {})
  }

  const play = () => {
    if (autoplay) {
      setAutoplay(false)
      return
    }
    manual.current?.abort()
    setAutoplay(true)
  }

  return (
    <TagCtx.Provider value={{ show, read: m.read, readKey: m.readKey, focus: m.focus, row: m.row, rm }}>
      <div ref={box}>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <Switch label="Show what VeloDive sees" checked={show} onChange={setShow} />
          {!rm && (
            <button
              type="button"
              onClick={play}
              className="press flex min-h-11 items-center gap-1.5 rounded-full px-3 text-[14px] font-medium text-ink-2 hover:text-ink"
              aria-label={autoplay ? 'Pause the Mail demo' : 'Play the Mail demo'}
            >
              {autoplay ? (
                <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden><path d="M3 2v8M9 2v8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
              ) : (
                <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden><path d="M3 1.6v8.8L10.4 6z" fill="currentColor" /></svg>
              )}
              {autoplay ? 'Pause' : 'Play'}
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(320px,390px)]">
          <div ref={stage} className="relative h-[400px] sm:h-[420px]">
            <MailWindow m={m} onPick={onPick} />
            <AiCursor {...cur} />
            <AnimatePresence>
              {m.ask && (
                <motion.div
                  className="absolute left-1/2 top-[118px] z-30 w-[min(390px,calc(100%-24px))] rounded-[26px] bg-white"
                  initial={{ opacity: 0, y: 14, x: '-50%' }}
                  animate={{ opacity: 1, y: 0, x: '-50%' }}
                  exit={{ opacity: 0, y: 10, x: '-50%', transition: { duration: 0.18 } }}
                  transition={SPRING}
                >
                  <HudPill
                    phase="asking"
                    title={`Send this email to ${SENDER[m.row]}?`}
                    sub="Ask Before Risky Actions is on"
                    actions={
                      <>
                        <button
                          type="button"
                          onClick={() => onAnswer('cancel')}
                          className={`press h-9 rounded-full px-4 text-[13px] font-semibold text-ink ring-1 ring-[rgb(19_32_58/0.14)] transition-colors ${m.answer === 'cancel' ? 'bg-[rgb(19_32_58/0.08)]' : 'bg-white'}`}
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => onAnswer('send')}
                          className={`press h-9 rounded-full px-4 text-[13px] font-semibold text-white transition-[background-color,transform] ${m.answer === 'send' ? 'scale-[0.97] bg-deep-2' : 'bg-deep'}`}
                        >
                          Send
                        </button>
                      </>
                    }
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <Log m={m} log={log} rm={rm} />
        </div>
        <p className="sr-only" aria-live="polite">{said}</p>
      </div>
    </TagCtx.Provider>
  )
}

/* ------------------------------------------------------------------ */
/* Fastest way first: pick a request, the ladder lights its rung.       */
/* ------------------------------------------------------------------ */

type AskId = 'sort' | 'tab' | 'reply' | 'circle'
const ASKS: Record<AskId, { label: string; rung: number; lines: string[] }> = {
  sort: { label: '“Sort my Desktop into folders”', rung: 0, lines: ['run mkdir -p ~/Desktop/Images ~/Desktop/PDFs', 'run mv -n ~/Desktop/*.png ~/Desktop/Images/', 'run mv -n ~/Desktop/*.pdf ~/Desktop/PDFs/'] },
  tab: { label: '“Open a new tab”', rung: 1, lines: ['key cmd+t'] },
  reply: { label: '“Reply to Maya”', rung: 2, lines: ['press #12'] },
  circle: { label: '“Draw a circle”', rung: 3, lines: ['draw circle 500 500 100'] },
}
const ASK_OPTIONS = (Object.keys(ASKS) as AskId[]).map((value) => ({ value, label: ASKS[value].label }))
const RUNGS = [
  { name: 'Terminal command', hint: 'Files and folders' },
  { name: 'Keyboard shortcut', hint: 'When the app has one' },
  { name: 'Button', hint: 'Pressed by its number' },
  { name: 'Click or drag', hint: 'Last: drawing, canvases' },
]

function FastestWay() {
  const rm = useReducedMotionPref()
  const box = useRef<HTMLDivElement>(null)
  const inView = useInView(box, 0.35)
  const [ask, setAsk] = useState<AskId>('sort')
  const [scan, setScan] = useState(-1)
  const [lit, setLit] = useState(() => (reducedMotion() ? ASKS.sort.rung : -1))
  const [typed, setTyped] = useState(() => (reducedMotion() ? ASKS.sort.lines.join('\n').length : 0))
  // The ladder first plays when it comes into view, then on every new pick (never again on scroll).
  const [started, setStarted] = useState(false)
  useEffect(() => {
    if (inView) setStarted(true)
  }, [inView])

  useEffect(() => {
    if (!started) return
    const a = ASKS[ask]
    const text = a.lines.join('\n')
    if (rm) {
      setScan(-1)
      setLit(a.rung)
      setTyped(text.length)
      return
    }
    const c = new AbortController()
    ;(async () => {
      setLit(-1)
      setTyped(0)
      // It looks from the top rung down and stops at the first way that fits the job.
      for (let i = 0; i <= a.rung; i++) {
        setScan(i)
        await sleep(i === a.rung ? 120 : 190, c.signal)
      }
      setLit(a.rung)
      setScan(-1)
      for (let i = 1; i <= text.length; i++) {
        setTyped(i)
        await sleep(text.length > 60 ? 9 : 22, c.signal)
      }
    })().catch(() => {})
    return () => c.abort()
  }, [ask, started, rm])

  const a = ASKS[ask]
  const active = lit >= 0 ? lit : scan
  const text = a.lines.join('\n').slice(0, typed)
  const full = typed >= a.lines.join('\n').length

  return (
    <div ref={box} className="mt-16 grid gap-8 lg:mt-20 lg:grid-cols-[minmax(0,330px)_minmax(0,1fr)] lg:gap-14">
      <div>
        <h3 className="h3 text-ink">Fastest way first</h3>
        <p className="mt-2 text-[16px] leading-relaxed text-ink-2">It picks the quickest sure way for each job. Clicking comes last.</p>
        <GlassTabs<AskId> aria-label="Pick a request" orientation="vertical" size="lg" value={ask} onValueChange={setAsk} options={ASK_OPTIONS} className="mt-6 w-full" />
      </div>

      <div className="relative">
        <span className="pointer-events-none absolute bottom-9 left-[25.5px] top-9 w-px bg-[rgb(19_32_58/0.14)]" aria-hidden />
        <ol className="relative grid gap-1" aria-label="The order VeloDive tries">
          {RUNGS.map((r, i) => {
            const isLit = lit === i
            const skipped = active >= 0 && i < active
            return (
              <li key={r.name} className="relative">
                {active === i && (
                  <motion.span
                    layoutId="vd-rung-lit"
                    className={`absolute inset-0 rounded-(--radius-card) ring-1 ${isLit ? 'bg-white shadow-(--shadow-soft) ring-[rgb(35_104_168/0.16)]' : 'bg-white/60 ring-[rgb(19_32_58/0.06)]'}`}
                    transition={rm ? { duration: 0 } : SPRING_SNAPPY}
                    aria-hidden
                  />
                )}
                <div className="relative flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:gap-6">
                  <div className="flex shrink-0 items-center gap-4 sm:w-[210px]">
                    <span
                      className={`relative grid size-3 shrink-0 place-items-center rounded-full transition-[background-color,box-shadow] duration-200 ${
                        isLit ? 'bg-deep shadow-[0_0_0_4px_rgb(35_104_168/0.16)]' : active === i ? 'bg-sky' : 'bg-white shadow-[0_0_0_1.5px_rgb(19_32_58/0.22)]'
                      }`}
                      aria-hidden
                    />
                    <span>
                      <span className={`block text-[15px] font-semibold leading-tight ${isLit ? 'text-ink' : 'text-ink-2'}`}>{r.name}</span>
                      <span className="block text-[13px] leading-snug text-ink-2">{r.hint}</span>
                    </span>
                  </div>
                  <div className="min-w-0 flex-1 pl-7 empty:hidden sm:min-h-[20px] sm:pl-0 sm:empty:block">
                    {skipped && <span className="text-[13px] font-medium text-ink-2">Skipped</span>}
                    {isLit && (
                      <code className="block whitespace-pre-wrap font-mono text-[13px] leading-[1.65] text-ink [overflow-wrap:anywhere]">
                        {text}
                        {!full && <span className="ml-px inline-block h-[1.05em] w-[1.5px] translate-y-[2px] bg-deep" aria-hidden />}
                      </code>
                    )}
                  </div>
                </div>
              </li>
            )
          })}
        </ol>
        <p className="sr-only" aria-live="polite">{full && lit >= 0 ? `${RUNGS[lit].name}: ${a.lines.join('; ')}` : ''}</p>
      </div>
    </div>
  )
}

export function SeesScreen() {
  return (
    <Section
      id="sees"
      ground="frost"
      title="It sees the buttons you see"
      lede="Each step, VeloDive gets a picture of the window and a numbered list of its buttons and fields. The AI answers with one short command per line."
    >
      <MailDemo />
      <FastestWay />
    </Section>
  )
}
