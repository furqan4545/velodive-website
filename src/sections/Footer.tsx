import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { Mark } from '@/components/Mark'
import { GITHUB } from '@/components/MenuBar'
import { useRelease } from '@/lib/release'
import { useReducedMotionPref } from '@/lib/motion'
import { LINES, say, soundStore, stop } from '@/lib/voice'

const DOCS = 'https://github.com/furqan4545/VeloDive/blob/main'

const PRODUCT: [string, string][] = [
  ['How it works', '#how'],
  ['Safety', '#asks'],
  ['Privacy', '#private'],
  ['Setup', '#setup'],
  ['Questions', '#faq'],
]
const GUIDES: [string, string][] = [
  ['Skydive alternatives', '/blog/openai-skydive-alternatives'],
  ['Is Skydive free?', '/blog/is-chatgpt-skydive-free'],
  ['VeloDive vs Skydive', '/blog/velodive-vs-openai-skydive'],
  ['Control a Mac by voice', '/blog/control-mac-with-voice'],
  ['Tidy files with AI', '/blog/organize-files-on-mac-with-ai'],
  ['All posts', '/blog'],
]
const PROJECT: [string, string][] = [
  ['GitHub repo', GITHUB],
  ['README', `${GITHUB}#readme`],
  ['Using VeloDive guide', `${DOCS}/docs/USING.md`],
  ['MIT licence', `${DOCS}/LICENSE`],
]
const CREDITS: [string, string, string][] = [
  ['transcribe.cpp', 'https://github.com/handy-computer/transcribe.cpp', 'hears you'],
  ['llama.cpp', 'https://github.com/ggml-org/llama.cpp', 'runs the brain and the voice'],
  ['ggml', 'https://github.com/ggml-org/ggml', 'runs the speech models'],
  ['sherpa-onnx', 'https://github.com/k2-fsa/sherpa-onnx', 'knows your voice'],
  ['Kokoro', 'https://huggingface.co/hexgrad/Kokoro-82M', 'the voice'],
  ['Freefall', 'https://github.com/walidboulanouar/freefall', 'showed the way'],
]

/* The winter sky, letter by letter: sky → ice → dusk, each letter one solid colour. */
const WORD = 'VeloDive'.split('')
const SKY = [0x72, 0xb5, 0xec]
const ICE = [0x94, 0xc2, 0xde]
const mix = (a: number[], b: number[], t: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(' ')})`
// One solid sky colour for the name; the sky-to-dusk gradient stays on the V mark.
const colour = (_i: number) => mix(SKY, ICE, 0.15)
const HELLO = LINES.hello.replace(/'/g, '’')

/**
 * The closing moment: VeloDive's name across the page. The letters lean up towards a pointer,
 * and a press makes VeloDive say hello in its real voice while the letters ride its sound.
 */
function Wordmark() {
  const box = useRef<HTMLDivElement>(null)
  const row = useRef<HTMLSpanElement>(null)
  const parts = useRef<(HTMLElement | null)[]>([])
  const pointer = useRef({ x: 0, inside: false, down: false })
  const wake = useRef<() => void>(() => {})
  const [size, setSize] = useState(0)
  const rm = useReducedMotionPref()
  const speaking = soundStore.use((s) => s.speaking === 'hello')

  // Fit the name to the full width of the column, at every width and once the font is in.
  useLayoutEffect(() => {
    const el = box.current
    const r = row.current
    if (!el || !r) return
    const fit = () => {
      const w = r.offsetWidth
      const cur = parseFloat(getComputedStyle(r).fontSize) || 100
      if (!w) return
      setSize((s) => {
        const next = Math.floor(((cur * el.clientWidth * 0.995) / w) * 1000) / 1000
        return Math.abs(next - s) < 0.25 ? s : next
      })
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    void document.fonts?.ready.then(fit)
    return () => ro.disconnect()
  }, [])

  // One small loop moves the letters, and only while something moves them.
  useEffect(() => {
    if (rm) {
      parts.current.forEach((p) => p && (p.style.transform = ''))
      return
    }
    let raf = 0
    let running = false
    let last = 0
    const y = parts.current.map(() => 0)
    const tick = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60
      last = now
      const t = now / 1000
      const fs = parseFloat(getComputedStyle(row.current!).fontSize) || 100
      const s = soundStore.get()
      const talking = s.speaking === 'hello'
      const k = 1 - Math.exp(-dt * 14)
      let busy = talking || pointer.current.inside
      parts.current.forEach((el, i) => {
        if (!el) return
        let target = 0
        if (pointer.current.inside) {
          const r = el.getBoundingClientRect()
          const d = (pointer.current.x - (r.left + r.width / 2)) / (fs * 0.55)
          const near = Math.exp(-d * d)
          target -= near * fs * (pointer.current.down ? 0.025 : 0.07)
        }
        if (talking) target -= (0.25 + s.level) * fs * 0.11 * (0.5 + 0.5 * Math.sin(t * 9 - i * 0.8))
        y[i] += (target - y[i]) * k
        if (Math.abs(target - y[i]) > 0.15) busy = true
        el.style.transform = `translate3d(0, ${y[i].toFixed(2)}px, 0)`
      })
      if (busy) raf = requestAnimationFrame(tick)
      else {
        running = false
        last = 0
      }
    }
    wake.current = () => {
      if (running) return
      running = true
      raf = requestAnimationFrame(tick)
    }
    const unsub = soundStore.subscribe(() => soundStore.get().speaking === 'hello' && wake.current())
    return () => {
      cancelAnimationFrame(raf)
      unsub()
      wake.current = () => {}
    }
  }, [rm])

  const move = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    pointer.current.x = e.clientX
    pointer.current.inside = true
    wake.current()
  }
  const leave = () => {
    pointer.current.inside = false
    pointer.current.down = false
    wake.current()
  }

  return (
    <div ref={box} className="mt-14 sm:mt-20">
      <button
        type="button"
        aria-label={speaking ? 'Stop VeloDive' : 'Hear VeloDive say hello'}
        onClick={() => (speaking ? stop() : void say('hello', { force: true }))}
        onPointerMove={move}
        onPointerEnter={move}
        onPointerLeave={leave}
        onPointerDown={() => {
          pointer.current.down = true
          wake.current()
        }}
        onPointerUp={() => {
          pointer.current.down = false
          wake.current()
        }}
        className="block w-full cursor-pointer select-none rounded-[28px] text-left transition-transform duration-150 ease-(--ease-out) active:scale-[0.99]"
      >
        <span
          ref={row}
          aria-hidden
          className="display inline-flex items-baseline whitespace-nowrap"
          style={{ fontSize: size ? `${size}px` : '15vw', letterSpacing: '-0.04em', lineHeight: 0.92, fontStretch: '118%' }}
        >
          <span ref={(el) => void (parts.current[0] = el)} className="mr-[0.03em] inline-block will-change-transform">
            <Mark className="block h-[0.74em] w-auto drop-shadow-[0_10px_24px_rgb(42_58_85/0.12)]" />
          </span>
          {WORD.map((ch, i) => (
            <span
              key={i}
              ref={(el) => void (parts.current[i + 1] = el)}
              className="inline-block will-change-transform [text-shadow:0_10px_24px_rgb(42_58_85/0.12)]"
              style={{ color: colour(i) }}
            >
              {ch}
            </span>
          ))}
        </span>
      </button>
      <p className="mt-4 flex min-h-6 items-start gap-2 text-[14px] leading-snug text-ink-2" aria-live="polite">
        <SpeakerGlyph on={speaking} />
        <span>{speaking ? `“${HELLO}”` : 'Press the name to hear VeloDive say hello.'}</span>
      </p>
    </div>
  )
}

function SpeakerGlyph({ on }: { on: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden className="mt-px shrink-0 text-deep-2">
      <path d="M3.5 7.5h2.8L10 4.4v11.2l-3.7-3.1H3.5z" fill="currentColor" />
      <path d="M13 7.3a3.6 3.6 0 0 1 0 5.4" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <path d="M15.2 5.2a6.6 6.6 0 0 1 0 9.6" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" className={`transition-opacity duration-200 ${on ? 'opacity-100' : 'opacity-40'}`} />
    </svg>
  )
}

function ExternalGlyph() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden className="shrink-0 opacity-55">
      <path d="M3 1.5h5.5V7M8.3 1.7 1.5 8.5" stroke="currentColor" strokeWidth="1.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

const HIT = 'inline-flex min-h-11 items-center gap-1.5 underline decoration-transparent decoration-1 underline-offset-[3px] transition-[text-decoration-color,color] duration-150 [@media(pointer:fine)]:min-h-8'
const LINK =
  'inline-flex min-h-11 items-center gap-1.5 text-[15px] text-ink underline decoration-transparent decoration-1 underline-offset-[3px] transition-[text-decoration-color,color] duration-150 hover:decoration-[rgb(19_32_58/0.45)] [@media(pointer:fine)]:min-h-8'

const CREDIT =
  'flex min-h-11 flex-col items-start justify-center py-1 text-[15px] leading-snug text-ink underline decoration-transparent decoration-1 underline-offset-[3px] transition-[text-decoration-color] duration-150 hover:decoration-[rgb(19_32_58/0.45)]'

function Column({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <h2 className="text-[13px] font-semibold text-ink-2">{title}</h2>
      <ul className="mt-2.5">{children}</ul>
    </div>
  )
}

export function Footer() {
  const rel = useRelease()
  return (
    <footer className="bg-snow pb-10 pt-20 sm:pt-24">
      <div className="wrap">
        <nav aria-label="More about VeloDive" className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4 lg:grid-cols-[minmax(0,1.2fr)_repeat(4,minmax(0,1fr))]">
          <div className="col-span-2 md:col-span-4 lg:col-span-1">
            <a href="#top" className="press inline-flex min-h-11 items-center gap-2.5" aria-label="VeloDive, back to the top">
              <Mark className="h-7 w-auto" />
              <span className="font-display text-[19px] font-semibold tracking-[-0.02em] text-ink [font-stretch:110%]">VeloDive</span>
            </a>
            <p className="mt-2 text-[14px] text-ink-2">Version {rel.version} · macOS 10.15 or later</p>
          </div>
          <Column title="Product">
            {PRODUCT.map(([label, href]) => (
              <li key={href}>
                <a className={LINK} href={href}>
                  {label}
                </a>
              </li>
            ))}
          </Column>
          <Column title="Guides">
            {GUIDES.map(([label, href]) => (
              <li key={href}>
                <a className={LINK} href={href}>
                  {label}
                </a>
              </li>
            ))}
          </Column>
          <Column title="Project">
            {PROJECT.map(([label, href]) => (
              <li key={label}>
                <a className={LINK} href={href} target="_blank" rel="noopener">
                  {label}
                  <ExternalGlyph />
                </a>
              </li>
            ))}
          </Column>
          <Column title="Credits">
            {CREDITS.map(([label, href, what]) => (
              <li key={label}>
                <a className={CREDIT} href={href} target="_blank" rel="noopener">
                  <span className="inline-flex items-center gap-1.5">
                    {label}
                    <ExternalGlyph />
                  </span>
                  <span className="text-[13px] text-ink-2">{what}</span>
                </a>
              </li>
            ))}
          </Column>
        </nav>

        <Wordmark />

        <div className="mt-10 flex flex-col gap-3 border-t border-line pt-6 text-[13px] text-ink-2 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 VeloDive · MIT licence · Mac and macOS are trademarks of Apple Inc.</p>
          <a href="#top" className={`${HIT} self-start text-[13px] text-ink-2 hover:text-ink hover:decoration-[rgb(19_32_58/0.45)] sm:self-auto`}>
            Back to the top
            <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden className="shrink-0">
              <path d="M5 8.5v-7M1.8 4.5 5 1.3l3.2 3.2" stroke="currentColor" strokeWidth="1.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
        </div>
      </div>
    </footer>
  )
}
