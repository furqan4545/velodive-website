import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { GlassCard, GlassTabs } from '@/components/liquid-glass'
import { Section } from '@/components/Section'
import { Mark } from '@/components/Mark'
import { useInView, reducedMotion, SPRING_SNAPPY } from '@/lib/motion'
import { LINES, say, soundStore, stop, type LineKey, type VoiceName } from '@/lib/voice'

/* When in a request VeloDive says each line: 0 right away, 1 when unsure, 2 with the result. */
const ROWS: { key: LineKey; step: 0 | 1 | 2 | null }[] = [
  { key: 'on-it', step: 0 },
  { key: 'okay-boss', step: 0 },
  { key: 'let-me-check', step: 0 },
  { key: 'stronger-ask', step: 1 },
  { key: 'taxes', step: 2 },
  { key: 'tokyo', step: 2 },
  { key: 'hello', step: null },
]

const STEPS = [
  { title: '“On it.”', text: 'About 0.1 s after a clear request' },
  { title: 'A question', text: 'When it isn’t sure what you mean' },
  { title: 'The result', text: 'The answer, or what it did' },
]

const VOICES: { value: VoiceName; label: string }[] = [
  { value: 'female', label: 'Female' },
  { value: 'male', label: 'Male' },
]

const words = (key: LineKey) => LINES[key].replace(/'/g, '’')

/* ---------------- The waveform: VeloDive's real audio level, with a short history ---------------- */

const BAR = 3
const GAP = 3
const SAMPLE_MS = 40

function VoiceWave({ inView }: { inView: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const kick = useRef<() => void>(() => {})
  const show = useRef<(v: boolean) => void>(() => {})

  useEffect(() => {
    const c = canvas.current
    const ctx = c?.getContext('2d')
    if (!c || !ctx) return
    const rm = reducedMotion()
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    const s = { w: 0, h: 0, n: 0, hist: [] as number[], idleT: 1.2, idleAmp: 1, idleUntil: 0, lastSample: 0, peak: 0, lastFrame: 0, raf: 0, visible: false }

    const idle = (i: number, t: number) => {
      const x = s.n > 1 ? i / (s.n - 1) : 0.5
      const edge = Math.sin(x * Math.PI)
      const a = 0.5 + 0.5 * Math.sin(i * 0.36 - t * 2.3)
      const b = 0.5 + 0.5 * Math.sin(i * 0.13 + t * 0.9 + 1.7)
      const c2 = 0.5 + 0.5 * Math.sin(i * 0.71 - t * 3.1 + 0.4)
      return (0.06 + 0.3 * a * b + 0.08 * c2) * (0.3 + 0.7 * edge)
    }

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, s.w, s.h)
      const total = s.n * (BAR + GAP) - GAP
      const x0 = (s.w - total) / 2
      const mid = s.h / 2
      for (let i = 0; i < s.n; i++) {
        const v = s.hist[i] ?? 0
        const base = idle(i, s.idleT) * s.idleAmp
        const voiced = v > base + 0.015
        const val = Math.max(v, base)
        const hh = Math.max(3, Math.pow(Math.min(1, val), 0.8) * (s.h - 14))
        ctx.fillStyle = voiced ? `rgba(35,104,168,${(0.3 + 0.7 * Math.pow(i / Math.max(1, s.n - 1), 1.4)).toFixed(3)})` : 'rgba(19,32,58,0.26)'
        const x = x0 + i * (BAR + GAP)
        const y = mid - hh / 2
        ctx.beginPath()
        if (ctx.roundRect) ctx.roundRect(x, y, BAR, hh, BAR / 2)
        else ctx.rect(x, y, BAR, hh)
        ctx.fill()
      }
    }

    const size = () => {
      s.w = c.clientWidth
      s.h = c.clientHeight
      c.width = Math.round(s.w * dpr)
      c.height = Math.round(s.h * dpr)
      const n = Math.max(12, Math.floor((s.w - 16 + GAP) / (BAR + GAP)))
      s.hist = n >= s.hist.length ? [...Array(n - s.hist.length).fill(0), ...s.hist] : s.hist.slice(s.hist.length - n)
      s.n = n
      draw()
    }

    const tick = (now: number) => {
      s.raf = 0
      const dt = s.lastFrame ? Math.min(64, now - s.lastFrame) : 16
      s.lastFrame = now
      const { speaking, level } = soundStore.get()
      if (speaking) s.peak = Math.max(s.peak, level)
      if (now - s.lastSample >= SAMPLE_MS) {
        s.lastSample = now
        s.hist.push(speaking ? s.peak : 0)
        s.hist.shift()
        s.peak = 0
      }
      s.idleAmp += ((speaking ? 0.35 : 1) - s.idleAmp) * 0.12
      const idling = !rm && now < s.idleUntil
      if (idling) s.idleT += dt / 1000
      draw()
      const tail = s.hist.some((v) => v > 0.001)
      if (s.visible && (speaking || tail || idling || Math.abs(s.idleAmp - (speaking ? 0.35 : 1)) > 0.01)) s.raf = requestAnimationFrame(tick)
      else s.lastFrame = 0
    }

    kick.current = () => {
      if (!s.raf && s.visible) s.raf = requestAnimationFrame(tick)
    }
    const setVisible = (v: boolean) => {
      s.visible = v
      if (v) {
        // A short idle preview each time it comes into view, then it rests until it speaks.
        s.idleUntil = performance.now() + 4500
        kick.current()
      }
    }
    show.current = setVisible

    const ro = new ResizeObserver(size)
    ro.observe(c)
    size()
    const unsub = soundStore.subscribe(() => {
      if (soundStore.get().speaking) kick.current()
    })
    return () => {
      ro.disconnect()
      unsub()
      cancelAnimationFrame(s.raf)
    }
  }, [])

  useEffect(() => {
    show.current(inView)
  }, [inView])

  return <canvas ref={canvas} className="block h-full w-full" aria-hidden />
}

/* ---------------- The section ---------------- */

export function Voice() {
  const voice = soundStore.use((s) => s.voice)
  const speaking = soundStore.use((s) => s.speaking)
  const [pending, setPending] = useState<LineKey | null>(null)
  const last = useRef<LineKey>('on-it')
  const card = useRef<HTMLDivElement>(null)
  const inView = useInView(card, 0.35)

  const shown = ROWS.find((r) => r.key === speaking)
  const step = shown?.step ?? null

  const play = (key: LineKey, v: VoiceName = voice) => {
    if (speaking === key || pending === key) {
      stop()
      setPending(null)
      return
    }
    last.current = key
    setPending(key)
    void say(key, { force: true, voice: v }).finally(() => setPending((p) => (p === key ? null : p)))
  }

  // Changing the voice plays the last line again in the other one, so the two can be compared.
  const pickVoice = (v: VoiceName) => {
    if (v === voice) return
    stop()
    soundStore.set({ voice: v })
    setPending(last.current)
    const key = last.current
    void say(key, { force: true, voice: v }).finally(() => setPending((p) => (p === key ? null : p)))
  }

  return (
    <Section id="voice" ground="sky" title="It talks back in its own voice" lede={<span className="text-ink">Press a line to hear VeloDive’s real voice.</span>}>
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,0.8fr)] lg:gap-16">
        <div ref={card}>
          <GlassCard className="rounded-(--radius-card) p-3 sm:p-5" role="group" aria-label="VeloDive’s voice player">
            <div className="flex flex-wrap items-center justify-between gap-3 px-1">
              <div className="flex items-center gap-2.5">
                <Mark className="h-6 w-auto" />
                <h3 className="text-[16px] font-semibold text-ink">VeloDive’s voice</h3>
              </div>
              <GlassTabs aria-label="Voice" size="md" value={voice} onValueChange={pickVoice} options={VOICES} />
            </div>

            <div className="mt-4 h-[104px] overflow-hidden rounded-[18px] bg-white/55 ring-1 ring-white/70 sm:h-[116px]">
              <VoiceWave inView={inView} />
            </div>

            <p className="mt-3 flex min-h-[3em] items-start px-1 text-[17px] font-semibold leading-snug text-ink" aria-live="polite">
              {speaking ? (
                <motion.span key={speaking} initial={reducedMotion() ? false : { opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={SPRING_SNAPPY}>
                  “{words(speaking)}”
                </motion.span>
              ) : (
                <span className="font-medium text-ink-2">Caramel-2, {voice} voice</span>
              )}
            </p>

            <ul className="mt-1 grid gap-2 sm:grid-cols-2">
              {ROWS.map((r) => {
                const on = speaking === r.key
                const loading = pending === r.key && !on
                const text = words(r.key)
                return (
                  <li key={r.key} className={r.step == null ? 'sm:col-span-2' : ''}>
                    <button
                      type="button"
                      onClick={() => play(r.key)}
                      aria-label={`${on || loading ? 'Stop' : 'Play'}: ${text}`}
                      className={`press flex min-h-12 w-full items-center gap-3 rounded-2xl px-2.5 py-2 text-left text-[15px] leading-snug text-ink ring-1 transition-[background-color,box-shadow] duration-200 ${
                        on ? 'bg-white shadow-(--shadow-soft) ring-[rgb(35_104_168/0.28)]' : 'bg-white/45 ring-white/60 hover:bg-white/80'
                      }`}
                    >
                      <span className={`grid size-8 shrink-0 place-items-center rounded-full transition-colors duration-200 ${on || loading ? 'bg-deep text-white' : 'bg-[rgb(19_32_58/0.08)] text-ink'}`} aria-hidden>
                        {on ? <StopGlyph /> : loading ? <span className="size-2 animate-pulse rounded-full bg-current" /> : <PlayGlyph />}
                      </span>
                      <span>{text}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </GlassCard>
        </div>

        <div className="max-w-[420px]">
          <ol className="relative grid gap-6" aria-label="When VeloDive talks during a request">
            <span aria-hidden className="absolute bottom-3 left-[11px] top-3 w-px bg-[rgb(19_32_58/0.18)]" />
            {STEPS.map((s, i) => {
              const on = step === i
              return (
                <li key={s.title} className="relative flex gap-4">
                  <span className="relative mt-0.5 grid size-6 shrink-0 place-items-center" aria-hidden>
                    <motion.span
                      className="absolute inset-0 rounded-full bg-white shadow-[0_1px_2px_rgb(19_32_58/0.12)]"
                      initial={false}
                      animate={{ scale: on ? 1 : 0.75 }}
                      transition={SPRING_SNAPPY}
                    />
                    <span className={`relative size-2.5 rounded-full transition-colors duration-200 ${on ? 'bg-deep' : 'bg-[rgb(19_32_58/0.3)]'}`} />
                  </span>
                  <div>
                    <p className="text-[17px] font-semibold leading-snug text-ink">{s.title}</p>
                    <p className="text-[16px] leading-snug text-ink">{s.text}</p>
                  </div>
                </li>
              )
            })}
          </ol>
          <p className="mt-8 text-[16px] leading-relaxed text-ink">
            The voice is Caramel-2. It runs on your Mac with MLX, so it needs Apple silicon. Pick female or male, or turn spoken replies off.
          </p>
        </div>
      </div>
    </Section>
  )
}

function PlayGlyph() {
  return (
    <svg width="11" height="12" viewBox="0 0 10 12" aria-hidden>
      <path d="M1.5 1v10L9 6z" fill="currentColor" />
    </svg>
  )
}

function StopGlyph() {
  return <span className="block size-2.5 rounded-[2px] bg-current" />
}
