import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode, type Ref } from 'react'
import { AnimatePresence, LayoutGroup, MotionConfig, animate, motion } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import { AiBrain01Icon, ArrowUp01Icon, CloudIcon, CursorPointer02Icon, Key01Icon, Mic01Icon, PasswordValidationIcon, SubtitleIcon, VideoOffIcon } from '@hugeicons/core-free-icons'
import { GlassTabs } from '@/components/liquid-glass'
import { Section } from '@/components/Section'
import { Keycap } from '@/components/Keycap'
import { MarkGlyph } from '@/components/Mark'
import { EASE_OUT, SPRING, sleep, useInView, useReducedMotionPref } from '@/lib/motion'

/* The three choices of VeloDive's setup window, word for word. */
const MODES = [
  { value: 'mac', label: 'On This Mac' },
  { value: 'plan', label: 'My ChatGPT Plan' },
  { value: 'key', label: 'My Own API Key' },
] as const
type Mode = (typeof MODES)[number]['value']
const ORDER: Mode[] = ['mac', 'plan', 'key']
const PROVIDERS = ['OpenAI', 'Claude', 'OpenRouter', 'DeepSeek'] as const
type Provider = (typeof PROVIDERS)[number]

function brainOf(mode: Mode, provider: Provider) {
  if (mode === 'mac') return { name: 'Muse Glimmer 1.5', short: 'Glimmer 1.5', sub: 'Sees the screen', where: 'On this Mac' }
  if (mode === 'plan') return { name: 'ChatGPT', short: 'ChatGPT', sub: 'Your plan, no key', where: 'Online' }
  return { name: provider, short: provider, sub: 'Your own key', where: 'Online' }
}

function useMedia(query: string) {
  const subscribe = useCallback((cb: () => void) => {
    const m = window.matchMedia(query)
    m.addEventListener('change', cb)
    return () => m.removeEventListener('change', cb)
  }, [query])
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false)
}

/** Where things sit inside the diagram, measured from the real layout (px, relative to the diagram box). */
type Geo = { w: number; h: number; y0: number; mic: number; stt: number; slot: number; apps: number; dockBottom: number; dockW: number; skyMid: number; edge: number }

export function Private() {
  const [mode, setMode] = useState<Mode>('mac')
  const [provider, setProvider] = useState<Provider>('OpenAI')
  const [tour, setTour] = useState(true)
  const [flowKey, setFlowKey] = useState(0)
  const [geo, setGeo] = useState<Geo | null>(null)
  const [brainPulse, setBrainPulse] = useState(0)
  const [appsPulse, setAppsPulse] = useState(0)
  const rm = useReducedMotionPref()
  const narrow = useMedia('(max-width: 559px)')

  const panel = useRef<HTMLDivElement>(null)
  const inView = useInView(panel, 0.35)
  const box = useRef<HTMLDivElement>(null)
  const sky = useRef<HTMLDivElement>(null)
  const dock = useRef<HTMLDivElement>(null)
  const screen = useRef<HTMLDivElement>(null)
  const micA = useRef<HTMLSpanElement>(null)
  const sttA = useRef<HTMLSpanElement>(null)
  const slotA = useRef<HTMLSpanElement>(null)
  const appsA = useRef<HTMLSpanElement>(null)
  const words = useRef<HTMLSpanElement>(null)
  const shot = useRef<HTMLSpanElement>(null)
  const step = useRef<HTMLSpanElement>(null)

  const modeRef = useRef(mode)
  modeRef.current = mode
  const geoRef = useRef(geo)
  geoRef.current = geo
  const online = mode !== 'mac'

  const measure = useCallback(() => {
    const b = box.current
    if (!b || !sky.current || !dock.current || !screen.current || !micA.current || !sttA.current || !slotA.current || !appsA.current) return
    const r = b.getBoundingClientRect()
    const cx = (el: Element) => { const q = el.getBoundingClientRect(); return q.left - r.left + q.width / 2 }
    const d = dock.current.getBoundingClientRect()
    const s = sky.current.getBoundingClientRect()
    const st = sttA.current.getBoundingClientRect()
    setGeo({
      w: r.width,
      h: r.height,
      y0: st.top - r.top + st.height / 2,
      mic: cx(micA.current),
      stt: cx(sttA.current),
      slot: cx(slotA.current),
      apps: cx(appsA.current),
      dockBottom: d.bottom - r.top,
      dockW: d.width,
      skyMid: (s.top + s.bottom) / 2 - r.top,
      edge: screen.current.getBoundingClientRect().top - r.top,
    })
  }, [])

  useLayoutEffect(() => {
    measure()
    const ro = new ResizeObserver(measure)
    if (box.current) ro.observe(box.current)
    void document.fonts?.ready.then(measure)
    return () => ro.disconnect()
  }, [measure])

  /* The pulses that run along the lines: your words and a picture of the screen go to the brain, a step comes back. */
  const live = useRef<{ stop: () => void }[]>([])
  const stopDots = useCallback(() => {
    live.current.forEach((a) => a.stop())
    live.current = []
    ;[words, shot, step].forEach((d) => d.current && (d.current.style.opacity = '0'))
  }, [])

  const travel = useCallback((el: HTMLElement | null, xs: number[], ys: number[], signal: AbortSignal, delay = 0) => {
    if (!el) return Promise.resolve()
    const seg = xs.slice(1).map((x, i) => Math.hypot(x - xs[i], ys[i + 1] - ys[i]))
    const total = seg.reduce((a, v) => a + v, 0) || 1
    let acc = 0
    const times = [0, ...seg.map((v) => (acc += v) / total)]
    const duration = Math.min(1.9, Math.max(0.8, total / 330))
    return new Promise<void>((resolve) => {
      const move = animate(el, { x: xs, y: ys }, { duration, delay, times, ease: 'linear' })
      const fade = animate(el, { opacity: [0, 1, 1, 0] }, { duration, delay, times: [0, 0.1, 0.88, 1], ease: 'linear' })
      live.current.push(move, fade)
      void move.then(() => resolve())
      signal.addEventListener('abort', () => { move.stop(); fade.stop(); resolve() }, { once: true })
    })
  }, [])

  const runFlow = useCallback(async (m: Mode, signal: AbortSignal) => {
    const g = geoRef.current
    if (!g) return
    const up = m !== 'mac'
    const top = g.dockBottom + 2
    if (up) {
      await Promise.all([
        travel(words.current, [g.stt, g.slot, g.slot], [g.y0, g.y0, top], signal),
        travel(shot.current, [g.apps, g.slot, g.slot], [g.y0, g.y0, top], signal, 0.4),
      ])
    } else {
      await Promise.all([
        travel(words.current, [g.stt, g.slot], [g.y0, g.y0], signal),
        travel(shot.current, [g.apps, g.slot], [g.y0, g.y0], signal, 0.25),
      ])
    }
    if (signal.aborted) return
    setBrainPulse((p) => p + 1)
    await sleep(700, signal)
    await travel(step.current, up ? [g.slot, g.slot, g.apps] : [g.slot, g.apps], up ? [top, g.y0, g.y0] : [g.y0, g.y0], signal)
    if (signal.aborted) return
    setAppsPulse((p) => p + 1)
  }, [travel])

  // The tour: it plays itself through the three choices while in view, then rests on your Mac.
  const ready = geo !== null
  useEffect(() => {
    if (!tour || !inView || rm || !ready) return
    const ac = new AbortController()
    void (async () => {
      try {
        await sleep(600, ac.signal)
        let i = ORDER.indexOf(modeRef.current)
        for (let n = 0; n < 3; n++) {
          if (n > 0) {
            i = (i + 1) % ORDER.length
            setMode(ORDER[i])
            await sleep(650, ac.signal)
          }
          await runFlow(ORDER[i], ac.signal)
          await sleep(1000, ac.signal)
        }
        setMode('mac')
        setTour(false)
      } catch { /* stopped */ }
    })()
    return () => { ac.abort(); stopDots() }
  }, [tour, inView, rm, ready, runFlow, stopDots])

  // After the visitor takes over: one run of the pulses for each choice they make.
  useEffect(() => {
    if (!flowKey || rm) return
    const ac = new AbortController()
    void (async () => {
      try {
        await sleep(560, ac.signal)
        await runFlow(modeRef.current, ac.signal)
      } catch { /* stopped */ }
    })()
    return () => { ac.abort(); stopDots() }
  }, [flowKey, rm, runFlow, stopDots])

  const choose = (m: Mode) => {
    setTour(false)
    setMode(m)
    setFlowKey((k) => k + 1)
  }
  const pick = (p: Provider) => {
    setTour(false)
    setProvider(p)
    setMode('key')
    setFlowKey((k) => k + 1)
  }
  const playing = tour && !rm

  return (
    <Section id="private" ground="snow" title="Pick where the thinking happens" lede="The thinking stays on your Mac unless you pick an online brain.">
      <MotionConfig reducedMotion="user">
        <div ref={panel} className="sky-ground relative overflow-hidden rounded-(--radius-card) px-3 pb-5 pt-3 shadow-(--shadow-soft) sm:px-6 sm:pt-6 md:px-8 md:pb-7">
          <div className="relative z-40 flex justify-center">
            <GlassTabs
              aria-label="Where VeloDive’s brain runs"
              size="lg"
              orientation={narrow ? 'vertical' : 'horizontal'}
              value={mode}
              onValueChange={choose}
              options={MODES}
              highlightClassName="bg-cloud"
              className={`bg-white! shadow-(--shadow-soft) ${narrow ? 'w-full' : ''}`}
            />
          </div>

          <LayoutGroup id="private-brain">
            <div ref={box} className="relative mt-3 md:mt-5">
              {/* Online: the sky above the Mac. */}
              <div ref={sky} className="relative mx-[3%] grid h-[136px] grid-cols-4 px-[10px] md:mx-[5%] md:h-[196px] md:px-[18px]">
                <div ref={dock} className="relative col-start-3 mt-5 flex h-[84px] w-[80px] items-start justify-center self-start justify-self-center md:mt-8 md:h-[150px] md:w-[164px] lg:w-[204px]">
                  <p className="absolute -top-5 left-1/2 -translate-x-1/2 whitespace-nowrap text-[12px] font-semibold text-ink md:-top-7 md:text-[14px]">Online</p>
                  <AnimatePresence initial={false}>
                    {!online && (
                      <motion.div
                        key="unused"
                        aria-hidden
                        className="absolute inset-0 flex flex-col items-center text-center md:rounded-2xl md:border-[1.5px] md:border-dashed md:border-white md:bg-white/25 md:pt-3"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0, transition: { duration: 0.12 } }}
                        transition={{ duration: 0.25 }}
                      >
                        <span className="grid size-11 place-items-center rounded-full border-[1.5px] border-dashed border-white bg-white/30 text-ink md:size-[52px]">
                          <HugeiconsIcon icon={CloudIcon} size={20} strokeWidth={1.8} />
                        </span>
                        <p className="mt-2 text-[12px] font-semibold leading-tight text-ink md:mt-2.5 md:text-[15px]">Not used</p>
                        <p className="mt-0.5 hidden text-[13px] leading-snug text-ink md:block">No online brain</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  {online && <Brain mode={mode} provider={provider} pulse={brainPulse} />}
                </div>
              </div>

              {/* The Mac. */}
              <div className="relative mx-[3%] md:mx-[5%]">
                <div ref={screen} className="rounded-t-[16px] bg-night p-[6px] pb-[8px] md:rounded-t-[22px] md:p-[10px] md:pb-[12px]">
                  <div className="overflow-hidden rounded-[10px] bg-white md:rounded-[12px]">
                    <div className="flex h-6 items-center gap-1.5 border-b border-[rgb(19_32_58/0.07)] bg-[#f6f7f9] px-2.5 md:h-7 md:px-3.5">
                      <MarkGlyph className="size-3.5 text-deep-2" />
                      <span className="text-[11px] font-semibold text-ink md:text-[12px]">Your Mac</span>
                    </div>
                    <div className="grid grid-cols-4 px-1 pb-5 pt-5 md:px-2 md:pb-8 md:pt-9">
                      <Node anchor={micA} icon={<HugeiconsIcon icon={Mic01Icon} size={22} strokeWidth={1.8} />} label="You talk" sub={<>Hold <Keycap k="fn" label="fn" /> + <Keycap k="Control" /></>} />
                      <Node anchor={sttA} icon={<HugeiconsIcon icon={SubtitleIcon} size={22} strokeWidth={1.8} />} label="Speech to text" sub="On your Mac, always" />
                      <div className="relative flex justify-center">
                        <span ref={slotA} aria-hidden className="pointer-events-none absolute left-1/2 top-0 size-11 -translate-x-1/2 md:size-[52px]" />
                        {online ? <Port /> : <Brain mode={mode} provider={provider} pulse={brainPulse} />}
                      </div>
                      <Node anchor={appsA} pulse={appsPulse} icon={<HugeiconsIcon icon={CursorPointer02Icon} size={22} strokeWidth={1.8} />} label="Your apps" sub="Clicks, types, scrolls" />
                    </div>
                  </div>
                </div>
                <div aria-hidden className="relative -mx-[3%] h-[10px] rounded-b-[10px] bg-[linear-gradient(#f1f3f6,#c3c9d3)] shadow-[0_18px_30px_-14px_rgb(19_32_58/0.5)] md:h-[14px] md:rounded-b-[16px]">
                  <span className="absolute left-1/2 top-0 h-[4px] w-[16%] -translate-x-1/2 rounded-b-[6px] bg-[#b3bac6]" />
                </div>
              </div>

              {geo && (
                <>
                  <svg className="pointer-events-none absolute inset-0 z-10" width={geo.w} height={geo.h} aria-hidden>
                    <line x1={geo.mic} y1={geo.y0} x2={geo.apps} y2={geo.y0} stroke="rgb(31 95 158 / 0.3)" strokeWidth={2} strokeLinecap="round" />
                    <AnimatePresence>
                      {online && (
                        <motion.path
                          key="lane"
                          d={`M ${geo.slot} ${geo.y0} V ${geo.dockBottom + 2}`}
                          fill="none"
                          stroke="#1f5f9e"
                          strokeWidth={2}
                          strokeLinecap="round"
                          initial={{ pathLength: rm ? 1 : 0, opacity: 1 }}
                          animate={{ pathLength: 1, opacity: 1 }}
                          exit={{ opacity: 0, transition: { duration: 0.15 } }}
                          transition={{ duration: rm ? 0 : 0.55, ease: EASE_OUT, delay: rm ? 0 : 0.2 }}
                        />
                      )}
                    </AnimatePresence>
                  </svg>

                  {/* The pulses: your words, a picture of the screen, and the step that comes back. */}
                  <span ref={words} aria-hidden className="pointer-events-none absolute left-0 top-0 z-[15] opacity-0">
                    <span className="block size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-deep ring-2 ring-white" />
                  </span>
                  <span ref={shot} aria-hidden className="pointer-events-none absolute left-0 top-0 z-[15] opacity-0">
                    <span className="block h-[10px] w-[13px] -translate-x-1/2 -translate-y-1/2 rounded-[3px] bg-white ring-2 ring-deep" />
                  </span>
                  <span ref={step} aria-hidden className="pointer-events-none absolute left-0 top-0 z-[15] opacity-0">
                    <span className="block size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[linear-gradient(145deg,#72b5ec,#9a93c4)] ring-2 ring-white" />
                  </span>

                  <AnimatePresence>
                    {online && (
                      <motion.div
                        key="legend"
                        className="pointer-events-none absolute z-30 -translate-y-1/2 space-y-1 text-[12px] font-semibold leading-tight text-ink md:space-y-1.5 md:text-[13px]"
                        style={{ right: geo.w - geo.slot + geo.dockW / 2 + 14, top: geo.skyMid }}
                        initial={{ opacity: 0, x: 6 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, transition: { duration: 0.12 } }}
                        transition={{ type: 'spring', bounce: 0, duration: 0.4, delay: 0.25 }}
                      >
                        <p className="flex items-center gap-2"><span className="size-2.5 shrink-0 rounded-full bg-deep ring-2 ring-white" />Your words</p>
                        <p className="flex items-center gap-2"><span className="h-[10px] w-[13px] shrink-0 rounded-[3px] bg-white ring-2 ring-deep" />A screen picture</p>
                        <p className="flex items-center gap-2"><span className="size-2.5 shrink-0 rounded-full bg-[linear-gradient(145deg,#72b5ec,#9a93c4)] ring-2 ring-white" />The next step</p>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <AnimatePresence>
                    {online && (
                      <motion.span
                        key="edge"
                        className="pointer-events-none absolute z-30 flex items-center gap-1 whitespace-nowrap rounded-full bg-deep px-2.5 py-1 text-[11px] font-semibold text-white shadow-[0_4px_12px_-2px_rgb(19_32_58/0.35)] md:text-[12px]"
                        style={{ left: geo.slot, top: geo.edge + (narrow ? 4 : 6), translateX: '-50%', translateY: '-50%' }}
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.12 } }}
                        transition={{ type: 'spring', bounce: 0, duration: 0.35, delay: 0.3 }}
                      >
                        <HugeiconsIcon icon={ArrowUp01Icon} size={13} strokeWidth={2.2} aria-hidden />
                        Leaves your Mac
                      </motion.span>
                    )}
                  </AnimatePresence>
                </>
              )}
            </div>
          </LayoutGroup>
        </div>

        <div className="mt-5 grid gap-x-10 gap-y-4 xl:grid-cols-[minmax(0,1fr)_auto] xl:items-start">
          <Status mode={mode} provider={provider} />
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-2 xl:justify-end">
            <p id="private-key-from" className="mr-1 text-[14px] font-medium text-ink-2">Your own key from</p>
            <div role="group" aria-labelledby="private-key-from" className="flex flex-wrap gap-1.5">
              {PROVIDERS.map((p) => {
                const on = mode === 'key' && provider === p
                return (
                  <button
                    key={p}
                    type="button"
                    aria-pressed={on}
                    onClick={() => pick(p)}
                    className={`press min-h-11 rounded-full px-4 text-[14px] font-medium ring-1 transition-[background-color,color,box-shadow] duration-200 ${
                      on ? 'bg-white text-ink shadow-(--shadow-soft) ring-[rgb(35_104_168/0.35)]' : 'bg-[rgb(19_32_58/0.045)] text-ink-2 ring-transparent hover:bg-[rgb(19_32_58/0.08)] hover:text-ink'
                    }`}
                  >
                    {p}
                  </button>
                )
              })}
            </div>
            {!rm && (
              <button
                type="button"
                onClick={() => {
                  if (playing) { setTour(false); stopDots() } else { setMode('mac'); setTour(true) }
                }}
                className="press ml-1 flex min-h-11 items-center gap-1.5 rounded-full px-3 text-[14px] font-medium text-ink-2 hover:text-ink"
                aria-label={playing ? 'Pause the brain demo' : 'Play the brain demo'}
              >
                {playing ? (
                  <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden><path d="M3 2v8M9 2v8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
                ) : (
                  <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden><path d="M3 1.6v8.8L10.4 6z" fill="currentColor" /></svg>
                )}
                {playing ? 'Pause' : 'Play'}
              </button>
            )}
          </div>
        </div>

        <ul className="mt-10 grid gap-x-8 gap-y-6 border-t border-line pt-8 sm:grid-cols-2 lg:mt-12 lg:grid-cols-4">
          {FACTS.map((f) => (
            <li key={f.key} className="flex gap-3 sm:flex-col sm:gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-mist text-deep-2" aria-hidden>
                <HugeiconsIcon icon={f.icon} size={19} strokeWidth={1.8} />
              </span>
              <p className="text-[15px] leading-snug text-ink-2">{f.text}</p>
            </li>
          ))}
        </ul>
      </MotionConfig>
    </Section>
  )
}

const FACTS = [
  { key: 'speech', icon: SubtitleIcon, text: <>Speech becomes text on your Mac, always.</> },
  { key: 'saves', icon: VideoOffIcon, text: <>It never saves recordings or screen pictures on its own.</> },
  { key: 'memory', icon: PasswordValidationIcon, text: <>Memory stays on your Mac, hides passwords, codes and card numbers, and has a “Forget Everything” button.</> },
  { key: 'keys', icon: Key01Icon, text: <>Online keys sit in a file only your Mac account can read.</> },
]

function Node({ anchor, icon, label, sub, pulse = 0 }: { anchor: Ref<HTMLSpanElement>; icon: ReactNode; label: string; sub?: ReactNode; pulse?: number }) {
  return (
    <div className="relative z-20 flex flex-col items-center px-0.5 text-center">
      <span ref={anchor} className="relative grid size-11 place-items-center rounded-full bg-white text-deep-2 shadow-(--shadow-soft) ring-1 ring-[rgb(19_32_58/0.10)] md:size-[52px]">
        {icon}
        <Ring n={pulse} />
      </span>
      <p className="mt-2 max-w-[64px] text-[12px] font-semibold leading-tight text-ink md:mt-2.5 md:max-w-none md:text-[15px]">{label}</p>
      {sub && <p className="mt-1 hidden text-[13px] leading-snug text-ink-2 md:block">{sub}</p>}
    </div>
  )
}

/** A ring that swells once from an icon when a pulse arrives there. */
function Ring({ n }: { n: number }) {
  if (!n) return null
  return (
    <motion.span
      key={n}
      aria-hidden
      className="pointer-events-none absolute inset-0 rounded-full ring-2 ring-sky"
      initial={{ opacity: 0.7, scale: 1 }}
      animate={{ opacity: 0, scale: 1.5 }}
      transition={{ duration: 0.7, ease: EASE_OUT }}
    />
  )
}

/** The brain: inside the Mac for On This Mac, up in the sky for an online brain. */
function Brain({ mode, provider, pulse }: { mode: Mode; provider: Provider; pulse: number }) {
  const b = brainOf(mode, provider)
  const here = mode === 'mac'
  return (
    <motion.div
      layoutId="vd-brain"
      transition={SPRING}
      className="relative z-20 flex h-[84px] w-[80px] flex-col items-center text-center md:-mt-3 md:h-[150px] md:w-[164px] md:rounded-2xl md:bg-white md:px-3 md:pt-3 md:shadow-(--shadow-window) md:ring-1 md:ring-[rgb(19_32_58/0.08)] lg:w-[204px]"
    >
      <span className="relative grid size-11 shrink-0 place-items-center rounded-full bg-[linear-gradient(145deg,#72b5ec,#9a93c4)] text-white shadow-[0_4px_14px_-4px_rgb(35_104_168/0.55)] md:size-[52px]">
        <HugeiconsIcon icon={AiBrain01Icon} size={23} strokeWidth={1.8} aria-hidden />
        <Ring n={pulse} />
      </span>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div
          key={b.name}
          className="flex flex-col items-center"
          initial={{ opacity: 0, filter: 'blur(3px)' }}
          animate={{ opacity: 1, filter: 'blur(0px)' }}
          exit={{ opacity: 0, transition: { duration: 0.12 } }}
          transition={{ duration: 0.28, ease: EASE_OUT }}
        >
          <p className="mt-2 text-[12px] font-semibold leading-tight text-ink md:mt-2.5 md:text-[15px]">
            <span className="md:hidden">{b.short}</span>
            <span className="hidden md:inline">{b.name}</span>
          </p>
          <p className="mt-0.5 hidden text-[13px] leading-snug text-ink-2 md:block">{b.sub}</p>
          <span
            className={`mt-2.5 hidden items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-semibold md:inline-flex ${
              here ? 'bg-[rgb(52_199_89/0.14)] text-[#1b6e31]' : 'bg-mist text-deep-2'
            }`}
          >
            <span className={`size-1.5 rounded-full ${here ? 'bg-[#1b6e31]' : 'bg-deep-2'}`} />
            {b.where}
          </span>
        </motion.div>
      </AnimatePresence>
    </motion.div>
  )
}

/** Where the brain sat: now a door the line goes up through. */
function Port() {
  return (
    <motion.div
      className="relative z-20 flex flex-col items-center text-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25, delay: 0.15 }}
    >
      <span className="grid size-11 place-items-center rounded-full border-2 border-dashed border-[rgb(31_95_158/0.45)] bg-white text-deep-2 md:size-[52px]">
        <HugeiconsIcon icon={ArrowUp01Icon} size={20} strokeWidth={2} aria-hidden />
      </span>
      <p className="mt-2 max-w-[64px] text-[12px] font-semibold leading-tight text-ink md:mt-2.5 md:max-w-none md:text-[15px]">Sent online</p>
      <p className="mt-1 hidden text-[13px] leading-snug text-ink-2 md:block">The brain is elsewhere</p>
    </motion.div>
  )
}

/** One or two plain lines on what happens with the choice; all three are stacked so the height never jumps. */
function Status({ mode, provider }: { mode: Mode; provider: Provider }) {
  const lines: Record<Mode, [ReactNode, ReactNode]> = {
    mac: [
      <>Muse Glimmer 1.5, or a model you already have in Ollama, LM Studio or Jan, thinks on your Mac. Nothing leaves your Mac.</>,
      <>Muse Glimmer is a separate 19.2 GB download and wants Apple silicon with 32 GB of memory.</>,
    ],
    plan: [
      <>Your words and a picture of the screen go to ChatGPT, on the plan you already have. No key needed.</>,
      <>Speech still becomes text on your Mac first.</>,
    ],
    key: [
      <>Your words and a picture of the screen go to {provider}, who bills you for what you use.</>,
      <>Speech still becomes text on your Mac first.</>,
    ],
  }
  return (
    <div className="grid max-w-[640px]">
      <p className="sr-only" aria-live="polite">{lines[mode][0]} {lines[mode][1]}</p>
      {ORDER.map((m) => {
        const on = m === mode
        return (
          <div
            key={m}
            aria-hidden
            className={`col-start-1 row-start-1 transition-opacity duration-300 ease-(--ease-out) ${on ? 'opacity-100' : 'invisible opacity-0'}`}
          >
            <p className="text-[17px] leading-snug text-ink">{lines[m][0]}</p>
            <p className="mt-1.5 text-[15px] leading-snug text-ink-2">{lines[m][1]}</p>
          </div>
        )
      })}
    </div>
  )
}
