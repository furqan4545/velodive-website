import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type RefObject } from 'react'
import { AnimatePresence, animate, motion, useMotionValue, type MotionValue } from 'motion/react'
import { Section } from '@/components/Section'
import { MacWindow } from '@/components/MacWindow'
import { AiCursor, type CursorState } from '@/components/AiCursor'
import { HudPill, type HudPhase } from '@/components/HudPill'
import { MarkGlyph } from '@/components/Mark'
import { Switch } from '@/components/liquid-glass/controls/Switch'
import { useInView, useReducedMotionPref, reducedMotion, sleep, SPRING, SPRING_SNAPPY } from '@/lib/motion'

const NOTE = 'buy milk'
type Hud = { phase: HudPhase; title: string; sub?: string }
const DONE_HUD: Hud = { phase: 'done', title: 'Done', sub: 'New note in Notes: buy milk' }

/* Where "You" idles in your own window while VeloDive works in Notes (fractions of the document). */
const DRIFT: [number, number][] = [
  [0.34, 0.36],
  [0.72, 0.5],
  [0.46, 0.66],
  [0.64, 0.84],
]

/** A point inside the scene, from a data-t target and fractions of its box. */
function useScenePoint(scene: RefObject<HTMLDivElement | null>) {
  return useCallback(
    (t: string, fx: number, fy: number) => {
      const s = scene.current
      const el = s?.querySelector<HTMLElement>(`[data-t="${t}"]`)
      if (!s || !el) return null
      const a = s.getBoundingClientRect()
      const r = el.getBoundingClientRect()
      return { x: r.left - a.left + r.width * fx, y: r.top - a.top + r.height * fy }
    },
    [scene],
  )
}

function useAiCursor(point: (t: string, fx: number, fy: number) => { x: number; y: number } | null, scene: RefObject<HTMLDivElement | null>) {
  const [cur, setCur] = useState<CursorState>({ x: 60, y: 60, visible: false, clicks: 0 })
  const last = useRef<[string, number, number] | null>(null)
  const place = useCallback(
    (t: string, fx = 0.5, fy = 0.6) => {
      const p = point(t, fx, fy)
      if (!p) return
      last.current = [t, fx, fy]
      setCur((c) => ({ ...c, visible: true, ...p }))
    },
    [point],
  )
  useEffect(() => {
    const s = scene.current
    if (!s) return
    const ro = new ResizeObserver(() => last.current && place(...last.current))
    ro.observe(s)
    return () => ro.disconnect()
  }, [scene, place])
  const click = useCallback(() => setCur((c) => ({ ...c, clicks: c.clicks + 1 })), [])
  const hide = useCallback(() => {
    last.current = null
    setCur((c) => ({ ...c, visible: false }))
  }, [])
  return { cur, place, click, hide }
}

/* ------------------------------------------------------------------ */
/* The two apps on the desktop.                                        */
/* ------------------------------------------------------------------ */

function NotesWindow({ made, text, active }: { made: boolean; text: string; active: boolean }) {
  const rows = [
    ...(made ? [{ key: 'new', title: text || 'New Note', when: '9:41', sel: true }] : []),
    { key: 'gift', title: 'Gift ideas', when: 'Yesterday', sel: !made },
    { key: 'book', title: 'Book club', when: 'Monday', sel: false },
  ]
  return (
    <MacWindow
      aria-label="Notes"
      active={active}
      className="h-full w-full"
      bodyClassName="flex @container"
      toolbar={
        <div className="flex h-10 items-center gap-2 px-3 text-[13px]">
          <span className="font-semibold text-ink">Notes</span>
          <span className="ml-2 grid size-7 place-items-center rounded-[7px] text-ink-2" data-t="new" aria-hidden>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M13 9v3.5a1.5 1.5 0 0 1-1.5 1.5h-8A1.5 1.5 0 0 1 2 12.5v-8A1.5 1.5 0 0 1 3.5 3H7" />
              <path d="M11.6 1.9a1.3 1.3 0 0 1 1.9 1.9L8.2 9.1 5.8 9.7l.6-2.4z" />
            </svg>
          </span>
        </div>
      }
    >
      <div className="hidden w-[40%] max-w-[200px] shrink-0 border-r border-[rgb(19_32_58/0.07)] bg-[#fafaf8] px-1.5 pt-1.5 text-[12px] @md:block">
        <AnimatePresence initial={false}>
          {rows.map((r) => (
            <motion.div
              key={r.key}
              layout="position"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={SPRING_SNAPPY}
              className={`rounded-[7px] px-2.5 py-2 ${r.sel ? 'bg-[rgb(255_204_0/0.32)]' : ''}`}
            >
              <p className="truncate font-semibold text-ink">{r.title}</p>
              <p className="text-ink-2">{r.when}</p>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <div className="min-w-0 flex-1 px-5 pt-3" data-t="editor">
        <p className="text-center text-[11px] text-ink-2">{made ? 'Today at 9:41' : 'Yesterday at 18:20'}</p>
        {made ? (
          <p className="mt-3 text-[18px] font-semibold leading-snug text-ink">
            <span data-t="caret">
              {text}
              <span className="ml-px inline-block h-[1.05em] w-[1.5px] translate-y-[3px] animate-[vd-caret_1s_steps(1)_infinite] bg-[#c99a00]" aria-hidden />
            </span>
          </p>
        ) : (
          <div className="mt-3 text-[14px] leading-relaxed text-ink">
            <p className="text-[18px] font-semibold leading-snug">Gift ideas</p>
            <p className="mt-1">Scarf for Dad</p>
            <p>Puzzle for Sam</p>
          </div>
        )}
      </div>
    </MacWindow>
  )
}

function DocWindow({ active }: { active: boolean }) {
  return (
    <MacWindow aria-label="Your document" title="Weekend plan" active={active} className="h-full w-full">
      <div className="absolute inset-0 bg-white px-6 pt-4 text-[14px] leading-7 text-ink" data-t="doc">
        <p className="text-[16px] font-semibold">Saturday</p>
        <p>Hike at 9, bring water</p>
        <p>Pick up the bikes</p>
        <p>
          Dinner with <span className="rounded-[3px] bg-[rgb(114_181_236/0.3)]">Maya</span> at 8
        </p>
      </div>
    </MacWindow>
  )
}

/** The visitor's own pointer, drawn as a plain macOS arrow. */
function YouCursor({ x, y, label, clicks }: { x: MotionValue<number>; y: MotionValue<number>; label: string; clicks: number }) {
  return (
    <motion.div className="pointer-events-none absolute left-0 top-0 z-30" style={{ x, y }} aria-hidden>
      <span key={clicks} className="absolute -left-4 -top-4 size-8 rounded-full border-2 border-ink/50" style={{ animation: clicks ? 'vd-ripple 480ms var(--ease-out) forwards' : 'none', opacity: 0 }} />
      <svg width="22" height="28" viewBox="0 0 22 28" className="relative -left-[2px] -top-[1px] drop-shadow-[0_1px_2px_rgb(0_0_0/0.35)]">
        <path d="M2 1.5 L2 21.5 L7.2 16.6 L11 25.2 L14.6 23.6 L10.9 15.3 L18 15.3 Z" fill="#111" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
      <span className="absolute left-4 top-6 whitespace-nowrap rounded-full bg-ink px-2 py-[3px] text-[11px] font-semibold leading-none text-white shadow-[0_4px_12px_rgb(19_32_58/0.3)]">{label}</span>
    </motion.div>
  )
}

/* ------------------------------------------------------------------ */
/* The desktop: VeloDive types in Notes, your pointer stays yours.     */
/* ------------------------------------------------------------------ */

function Desktop() {
  const rm = useReducedMotionPref()
  const scene = useRef<HTMLDivElement>(null)
  const inView = useInView(scene, 0.35)
  const point = useScenePoint(scene)
  const ai = useAiCursor(point, scene)
  const still = reducedMotion()

  const [made, setMade] = useState(still)
  const [text, setText] = useState(still ? NOTE : '')
  const [hud, setHud] = useState<Hud | null>(still ? DONE_HUD : null)
  const [status, setStatus] = useState('')
  const [autoplay, setAutoplay] = useState(true)
  const [fg, setFg] = useState(false)
  const fgRef = useRef(fg)
  fgRef.current = fg
  const [borrowed, setBorrowed] = useState(false)
  const borrowRef = useRef(false)
  const [menu, setMenu] = useState(false)

  // Your pointer: it follows the visitor's own mouse, or idles in your document until they move it.
  const yx = useMotionValue(0)
  const yy = useMotionValue(0)
  const [youClicks, setYouClicks] = useState(0)
  const took = useRef(false)
  const lastYou = useRef<{ x: number; y: number } | null>(null)

  const moveYou = useCallback(
    (x: number, y: number, duration = 1) => {
      animate(yx, x, { type: 'spring', bounce: 0, duration })
      animate(yy, y, { type: 'spring', bounce: 0, duration })
    },
    [yx, yy],
  )
  const borrow = (on: boolean) => {
    borrowRef.current = on
    setBorrowed(on)
  }

  useLayoutEffect(() => {
    const p = point('doc', DRIFT[0][0], DRIFT[0][1])
    if (p) {
      yx.set(p.x)
      yy.set(p.y)
    }
    if (reducedMotion()) requestAnimationFrame(() => ai.place('caret', 1, 1.05))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Keep the idle pointer in your document when the layout changes size.
  useEffect(() => {
    const s = scene.current
    if (!s) return
    const ro = new ResizeObserver(() => {
      if (took.current) return
      const p = point('doc', DRIFT[0][0], DRIFT[0][1])
      if (p) {
        yx.set(p.x)
        yy.set(p.y)
      }
    })
    ro.observe(s)
    return () => ro.disconnect()
  }, [point, yx, yy])

  // Under reduced motion the scene rests on its finished still: the note typed, both pointers in place.
  useEffect(() => {
    if (!rm) return
    setMade(true)
    setText(NOTE)
    setHud(DONE_HUD)
    borrow(false)
    const r = requestAnimationFrame(() => ai.place('caret', 1, 1.05))
    return () => cancelAnimationFrame(r)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rm])

  // While nobody has touched the scene, "You" keeps working in your own document.
  useEffect(() => {
    if (rm || !inView || !autoplay) return
    const c = new AbortController()
    ;(async () => {
      for (let i = 1; ; i = (i + 1) % DRIFT.length) {
        await sleep(2300, c.signal)
        if (took.current || borrowRef.current) continue
        const p = point('doc', DRIFT[i][0], DRIFT[i][1])
        if (p) moveYou(p.x, p.y, 1.1)
      }
    })().catch(() => {})
    return () => c.abort()
  }, [rm, inView, autoplay, point, moveYou])

  // VeloDive's request, on a loop: "Open Notes and make a new note that says buy milk."
  useEffect(() => {
    if (rm || !inView || !autoplay) return
    const c = new AbortController()
    const signal = c.signal
    const go = async (t: string, fx: number, fy: number) => {
      if (fgRef.current) {
        // In the foreground VeloDive uses the real mouse: your pointer goes with it.
        borrow(true)
        ai.hide()
        const p = point(t, fx, fy)
        if (p) moveYou(p.x, p.y, 0.7)
      } else {
        ai.place(t, fx, fy)
      }
      await sleep(720, signal)
    }
    const tap = () => (fgRef.current ? setYouClicks((n) => n + 1) : ai.click())
    ;(async () => {
      for (;;) {
        setMade(false)
        setText('')
        setHud(null)
        ai.hide()
        await sleep(1100, signal)
        setHud({ phase: 'working', title: 'Making a new note', sub: fgRef.current ? 'Notes, using your mouse' : 'Notes, in the background' })
        setStatus('VeloDive is making a new note in Notes')
        await go('new', 0.5, 0.55)
        tap()
        await sleep(260, signal)
        setMade(true)
        await sleep(480, signal)
        await go('caret', 0, 1.05)
        tap()
        await sleep(300, signal)
        for (let i = 1; i <= NOTE.length; i++) {
          setText(NOTE.slice(0, i))
          await sleep(105, signal)
          if (!fgRef.current) ai.place('caret', 1, 1.05)
        }
        await sleep(500, signal)
        setHud(DONE_HUD)
        setStatus('Done: a new note that says buy milk')
        if (borrowRef.current) {
          borrow(false)
          const back = took.current ? lastYou.current : point('doc', DRIFT[0][0], DRIFT[0][1])
          if (back) moveYou(back.x, back.y, 0.5)
        }
        await sleep(900, signal)
        ai.hide()
        await sleep(2600, signal)
      }
    })().catch(() => {})
    return () => {
      c.abort()
      if (borrowRef.current) borrow(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rm, inView, autoplay, point, moveYou])

  const local = (e: ReactPointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top }
  }
  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return
    const p = local(e)
    took.current = true
    lastYou.current = p
    if (borrowRef.current) return
    yx.stop()
    yy.stop()
    yx.set(p.x)
    yy.set(p.y)
  }
  const onDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    const p = local(e)
    took.current = true
    lastYou.current = p
    if (!borrowRef.current) {
      if (e.pointerType === 'mouse') {
        yx.set(p.x)
        yy.set(p.y)
      } else moveYou(p.x, p.y, 0.4)
    }
    setYouClicks((n) => n + 1)
  }

  const toggleFg = (on: boolean) => {
    setFg(on)
    setMenu(true)
  }
  useEffect(() => {
    if (!menu) return
    const t = setTimeout(() => setMenu(false), 1800)
    return () => clearTimeout(t)
  }, [menu, fg])

  const notesFront = borrowed
  return (
    <div>
      <div
        ref={scene}
        onPointerMove={onMove}
        onPointerDown={onDown}
        role="img"
        aria-label="A Mac desktop. VeloDive’s glowing cursor makes a new note in Notes and types “buy milk”, while your own pointer keeps working in another window."
        className="sky-ground @container relative h-[480px] touch-manipulation select-none overflow-hidden rounded-(--radius-band) shadow-[inset_0_0_0_1px_rgb(255_255_255/0.35)] [@media(pointer:fine)]:cursor-none"
      >
        {/* Menu bar, with VeloDive's V where its menu lives. */}
        <div className="absolute inset-x-0 top-0 z-30 flex h-7 items-center gap-4 bg-white/45 px-4 text-[12px] font-semibold text-ink">
          <span>{notesFront ? 'Notes' : 'TextEdit'}</span>
          <span className="hidden font-medium @sm:inline">File</span>
          <span className="hidden font-medium @sm:inline">Edit</span>
          <span className="hidden font-medium @md:inline">View</span>
          <span className="ml-auto flex items-center gap-3">
            <span className={`grid size-6 place-items-center rounded-[6px] transition-colors duration-200 ${menu ? 'bg-white/70' : ''}`}>
              <MarkGlyph className="h-3.5 w-3.5" />
            </span>
            <span className="num font-medium">Mon 9:41</span>
          </span>
        </div>
        <AnimatePresence>
          {menu && (
            <motion.div
              className="absolute right-[52px] top-8 z-40 w-[230px] rounded-[10px] bg-white/95 p-1.5 text-[13px] text-ink shadow-(--shadow-lift) ring-1 ring-[rgb(19_32_58/0.1)]"
              style={{ transformOrigin: 'top right' }}
              initial={{ opacity: 0, scale: 0.96, y: -4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.15 } }}
              transition={SPRING_SNAPPY}
            >
              <p className="flex items-center gap-2 rounded-[6px] bg-deep px-2 py-1.5 font-medium text-white">
                <span className="w-3.5">
                  {fg && (
                    <svg width="13" height="13" viewBox="0 0 14 14" aria-hidden>
                      <path d="m2.5 7.5 3 3 6-7" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </span>
                Act in the Foreground
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Notes: where VeloDive works. Behind your window unless it borrows the mouse. */}
        <motion.div
          className="absolute left-3 top-[44%] h-[37%] w-[88%] @2xl:left-[4%] @2xl:top-[17%] @2xl:h-[60%] @2xl:w-[53%]"
          style={{ zIndex: notesFront ? 20 : 10 }}
          animate={{ scale: notesFront ? 1 : 0.985 }}
          transition={SPRING}
        >
          <NotesWindow made={made} text={text} active={notesFront} />
        </motion.div>

        {/* Your own window: front and active, because you are using it. */}
        <motion.div
          className="absolute right-3 top-11 h-[34%] w-[74%] @2xl:right-[4%] @2xl:top-[24%] @2xl:h-[54%] @2xl:w-[44%]"
          style={{ zIndex: notesFront ? 10 : 20 }}
          animate={{ scale: notesFront ? 0.985 : 1 }}
          transition={SPRING}
        >
          <DocWindow active={!notesFront} />
        </motion.div>

        <AnimatePresence>
          {hud && (
            <motion.div
              className="absolute inset-x-3 bottom-3 z-30 @2xl:inset-x-auto @2xl:bottom-[4.5%] @2xl:left-[4%] @2xl:w-[340px]"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8, transition: { duration: 0.18 } }}
              transition={SPRING}
            >
              <HudPill phase={hud.phase} title={hud.title} sub={hud.sub} />
            </motion.div>
          )}
        </AnimatePresence>

        {!borrowed && <AiCursor {...ai.cur} />}
        <YouCursor x={yx} y={yy} clicks={youClicks} label={borrowed ? 'You (borrowed)' : 'You'} />
      </div>

      <div className="mt-6 flex flex-col gap-5 md:flex-row md:items-center md:justify-between md:gap-10">
        <p className="max-w-[54ch] text-[16px] leading-relaxed text-ink-2">
          For games and drawing apps, pick <span className="font-semibold text-ink">Act in the Foreground</span> in VeloDive’s menu. Drawing in the background borrows your pointer
          for a few seconds, then gives it back.
        </p>
        <div className="flex shrink-0 flex-wrap items-center gap-x-6 gap-y-3">
          <Switch label="Act in the Foreground" checked={fg} onChange={toggleFg} />
          {!rm && (
            <button
              type="button"
              onClick={() => setAutoplay((a) => !a)}
              className="press flex min-h-11 items-center gap-1.5 rounded-full px-3 text-[14px] font-medium text-ink-2 hover:text-ink"
              aria-label={autoplay ? 'Pause the Notes demo' : 'Play the Notes demo'}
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
      </div>
      <p className="sr-only" aria-live="polite">{status}</p>
    </div>
  )
}

export function Background() {
  return (
    <Section
      id="background"
      ground="snow"
      title="Your pointer stays yours"
      lede="VeloDive works behind the scenes, so your mouse and keyboard stay free while it types. The glowing cursor shows where it’s acting."
    >
      <Desktop />
    </Section>
  )
}
