import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { GlassButton } from '@/components/liquid-glass'
import { Switch } from '@/components/liquid-glass/controls/Switch'
import { SkyCanvas } from '@/components/SkyCanvas'
import { AiCursor } from '@/components/AiCursor'
import { VeloBar } from '@/components/VeloBar'
import { Keycap } from '@/components/Keycap'
import { GITHUB } from '@/components/MenuBar'
import { SafariApp, MailApp, BoardApp, DesktopIcons } from '@/demo/apps'
import { hero, run, startListening, cancelListening, setAutoplay, stopDemo, answerQuestion, setStage, nextRequest, REQUESTS, DESIGN, type AppId } from '@/demo/hero'
import { useInView, reducedMotion } from '@/lib/motion'
import { soundStore, enableSound } from '@/lib/voice'

/* Where each window sits on the desktop, front and back (unscaled stage pixels). */
const SLOTS: Record<AppId, { x: number; y: number; w: number; h: number }> = {
  safari: { x: 0, y: 40, w: 560, h: 380 },
  mail: { x: 70, y: 8, w: 540, h: 360 },
  board: { x: 28, y: 92, w: 500, h: 350 },
}
/* On a phone the stage shows one window at a time, larger, beside the desktop files. */
const COMPACT = { w: 470, h: 350 }
const COMPACT_SLOT = { x: 0, y: 6, w: 384, h: 336 }
const WIDE = { w: 700, h: 470 }
const ORDER: AppId[] = ['board', 'mail', 'safari']

function Stage() {
  const wrap = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)
  const [k, setK] = useState(1)
  const [compact, setCompact] = useState(false)
  const front = hero.use((s) => s.front)
  const cursor = hero.use((s) => s.cursor)

  useLayoutEffect(() => {
    const el = wrap.current!
    const ro = new ResizeObserver(() => {
      const small = el.clientWidth < 520
      Object.assign(DESIGN, small ? COMPACT : WIDE)
      setCompact(small)
      setK(Math.min(1, el.clientWidth / DESIGN.w))
    })
    ro.observe(el)
    setStage(inner.current)
    return () => {
      ro.disconnect()
      setStage(null)
    }
  }, [])

  // The front window first in paint order last.
  const order = [...ORDER.filter((a) => a !== front), front]

  return (
    <div ref={wrap} className="relative w-full" style={{ height: DESIGN.h * k }}>
      <div ref={inner} data-stage className="absolute left-0 top-0 origin-top-left" style={{ width: DESIGN.w, height: DESIGN.h, transform: `scale(${k})` }}>
        {order.map((id, z) => {
          const slot = compact ? COMPACT_SLOT : SLOTS[id]
          const isFront = id === front
          return (
            <motion.div
              key={id}
              className="absolute"
              style={{ left: slot.x, top: slot.y, width: slot.w, height: slot.h, zIndex: z + 1 }}
              animate={{ scale: isFront ? 1 : 0.965, opacity: compact && !isFront ? 0 : 1, y: isFront ? 0 : -4 }}
              transition={{ type: 'spring', bounce: 0, duration: 0.5 }}
            >
              {id === 'safari' && <SafariApp active={isFront} />}
              {id === 'mail' && <MailApp active={isFront} />}
              {id === 'board' && <BoardApp active={isFront} />}
            </motion.div>
          )
        })}
        <DesktopIcons compact={compact} />
        <AiCursor {...cursor} />
      </div>
    </div>
  )
}

function Requests() {
  const selected = hero.use((s) => s.selected)
  const running = hero.use((s) => s.running)
  const autoplay = hero.use((s) => s.autoplay)
  const sound = soundStore.use((s) => s.on)
  return (
    <div className="lg:mt-2">
      <div className="mb-3 flex items-center justify-between gap-4">
        <p className="text-[14px] font-semibold text-ink">Try saying</p>
        <div className="flex items-center gap-4">
          <span className="[&_label]:py-[11px]"><Switch size="sm" label="Sound" checked={sound} onChange={(v) => enableSound(v)} /></span>
          <button
            type="button"
            className="press flex min-h-11 items-center gap-1.5 rounded-full px-2 text-[13px] font-medium text-ink-2 hover:text-ink"
            onClick={() => setAutoplay(!autoplay)}
            aria-label={autoplay ? 'Pause the desktop demo' : 'Play the desktop demo'}
          >
            {autoplay ? (
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden><path d="M3 2v8M9 2v8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
            ) : (
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden><path d="M3 1.6v8.8L10.4 6z" fill="currentColor" /></svg>
            )}
            {autoplay ? 'Pause' : 'Play'}
          </button>
        </div>
      </div>
      <ul className="-m-1.5 flex snap-x gap-2 overflow-x-auto p-1.5 [scrollbar-width:none] lg:flex-col lg:overflow-visible">
        {REQUESTS.map((r) => {
          const on = selected === r.id
          return (
            <li key={r.id} className="snap-start">
              <button
                type="button"
                onClick={() => void run(r.id)}
                aria-pressed={on}
                className={`press group flex min-h-11 w-[min(78vw,340px)] items-center gap-2.5 rounded-2xl px-3.5 py-2 text-left text-[15px] leading-snug ring-1 transition-[background-color,box-shadow,color] duration-200 lg:w-full ${
                  on ? 'bg-white/90 text-ink shadow-(--shadow-soft) ring-[rgb(35_104_168/0.25)]' : 'bg-white/45 text-ink/85 ring-white/50 hover:bg-white/70'
                }`}
              >
                <span className={`grid size-6 shrink-0 place-items-center rounded-full transition-colors ${on ? 'bg-deep text-white' : 'bg-[rgb(19_32_58/0.08)] text-ink-2'}`} aria-hidden>
                  {running === r.id ? (
                    <span className="size-2 animate-pulse rounded-full bg-current" />
                  ) : (
                    <svg width="10" height="12" viewBox="0 0 10 12"><path d="M1.5 1v10L9 6z" fill="currentColor" /></svg>
                  )}
                </span>
                “{r.words}”
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export function Hero() {
  const section = useRef<HTMLElement>(null)
  const inView = useInView(section, 0.3)
  const phase = hero.use((s) => s.phase)
  const running = hero.use((s) => s.running)
  const autoplay = hero.use((s) => s.autoplay)
  const holding = hero.use((s) => s.holding)
  const lastEsc = useRef(0)

  // The demo plays itself, one request after another, until the visitor takes over or pauses it.
  useEffect(() => {
    if (!inView || !autoplay || running || reducedMotion()) return
    const s = hero.get()
    if (s.played.length >= REQUESTS.length) return
    const first = s.played.length === 0 && s.phase === 'idle'
    const id = first ? s.selected : nextRequest(s.selected)
    const t = setTimeout(() => void run(id, { auto: true }), first ? 1500 : 2600)
    return () => clearTimeout(t)
  }, [inView, autoplay, running])

  // Leaving the hero stops a request that was playing by itself.
  useEffect(() => {
    if (!inView && hero.get().running && hero.get().autoplay) stopDemo(false, { keepAutoplay: true })
  }, [inView])

  // Hold ⌃ control to talk (fn can't be seen by a web page), Esc twice to stop, Esc to say no.
  useEffect(() => {
    const typing = (t: EventTarget | null) => t instanceof HTMLElement && (t.isContentEditable || /INPUT|TEXTAREA|SELECT/.test(t.tagName))
    // Control held alone for a moment means talk; Control with another key (copy, switch tabs) is left alone.
    let hold: ReturnType<typeof setTimeout> | undefined
    const clear = () => {
      clearTimeout(hold)
      hold = undefined
      cancelListening()
    }
    const down = (e: KeyboardEvent) => {
      if (typing(e.target)) return
      if (e.key !== 'Control' && (e.ctrlKey || hold)) clear()
      if (e.key === 'Control' && !e.repeat && !e.altKey && !e.metaKey && !e.shiftKey && inView) {
        clearTimeout(hold)
        hold = setTimeout(() => {
          hold = undefined
          startListening()
        }, 250)
      }
      if (e.key === 'Escape') {
        const now = performance.now()
        if (hero.get().phase === 'asking') answerQuestion(false)
        else if (now - lastEsc.current < 1000 && hero.get().running) stopDemo()
        lastEsc.current = now
      }
    }
    const up = (e: KeyboardEvent) => {
      if (e.key !== 'Control') return
      if (hold) {
        clearTimeout(hold)
        hold = undefined
        return
      }
      if (hero.get().holding) void run(hero.get().selected, { listened: true })
    }
    const hidden = () => document.hidden && clear()
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', clear)
    window.addEventListener('contextmenu', clear)
    document.addEventListener('visibilitychange', hidden)
    return () => {
      clearTimeout(hold)
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', clear)
      window.removeEventListener('contextmenu', clear)
      document.removeEventListener('visibilitychange', hidden)
    }
  }, [inView])

  return (
    <section ref={section} id="top" className="relative isolate overflow-hidden bg-[#a9cdee]" aria-labelledby="hero-title">
      <div className="sky-ground absolute inset-0 -z-10" />
      <div className="absolute inset-0 -z-10">
        <SkyCanvas />
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-40 bg-[linear-gradient(to_bottom,rgb(251_249_251/0),#fbf9fb)]" />

      <div className="wrap grid min-h-[max(100svh,760px)] grid-cols-1 content-center gap-x-12 gap-y-8 pb-16 pt-[calc(var(--menubar)+40px)] lg:grid-cols-[minmax(400px,1fr)_minmax(0,680px)] lg:grid-rows-[auto_auto] lg:pb-20 xl:gap-x-16">
        <div className="max-w-[560px] lg:col-start-1 lg:row-start-1 lg:self-end" data-enter>
          <motion.h1
            id="hero-title"
            className="display text-[clamp(2.75rem,1.6rem+4.2vw,4.6rem)] text-ink"
            initial={{ opacity: 0, y: 14, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ type: 'spring', bounce: 0, duration: 0.9 }}
          >
            Talk to your Mac. It does the work.
          </motion.h1>
          <motion.p
            className="lede mt-5 text-ink/80"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', bounce: 0, duration: 0.9, delay: 0.08 }}
          >
            VeloDive is a free voice agent for macOS. Hold <span className="whitespace-nowrap"><Keycap k="fn" label="fn" down={holding} /> + <Keycap k="Control" label="⌃ control" down={holding} /></span>, say what you want and let go. It sees your screen and clicks, types and scrolls for you.
          </motion.p>
          <motion.div
            className="mt-7 flex flex-wrap items-center gap-3"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', bounce: 0, duration: 0.9, delay: 0.16 }}
          >
            <GlassButton asChild size="lg" material="tinted" className="bg-deep text-white" icon={<GitHubGlyph />}>
              <a href={GITHUB} target="_blank" rel="noopener">Get VeloDive on GitHub</a>
            </GlassButton>
            <GlassButton asChild size="lg">
              <a href="#how">See how it works</a>
            </GlassButton>
          </motion.div>
          <p className="mt-5 text-[14px] font-medium text-ink/75">Free and open source · macOS 10.15 or later · Apple silicon and Intel</p>
        </div>

        <motion.div
          className="relative lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center"
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', bounce: 0, duration: 1, delay: 0.12 }}
        >
          <Stage />
          <div className="relative z-50 mt-4 lg:absolute lg:-bottom-6 lg:right-[-8px] lg:mt-0 lg:w-[400px]">
            <VeloBar />
          </div>
          <p className="sr-only" aria-live="polite">{phase === 'done' ? hero.get().title : ''}</p>
        </motion.div>

        <div className="max-w-[560px] lg:col-start-1 lg:row-start-2 lg:self-start">
          <Requests />
        </div>
      </div>
    </section>
  )
}

function GitHubGlyph() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden fill="currentColor">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z" />
    </svg>
  )
}
