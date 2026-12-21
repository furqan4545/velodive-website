import { useCallback, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { Section } from '@/components/Section'
import { MacWindow } from '@/components/MacWindow'
import { AppVideo, type AppVideoHandle } from '@/components/AppVideo'
import { SPRING } from '@/lib/motion'

/* The seven screens of the real setup recording (onboarding.mp4, 12.16 s). `at` is where a screen
   takes over (the middle of the recording's cross-fade), `seek` a frame where it is fully shown. */
type Need = 'brain' | 'permissions' | 'speech' | 'voice'
const LENGTH = 12.16
const STEPS: { name: string; at: number; seek: number; optional?: boolean; need?: Need }[] = [
  { name: 'Brain', at: 0, seek: 0.05, need: 'brain' },
  { name: 'Model', at: 1.85, seek: 2.1, need: 'brain' },
  { name: 'Permissions', at: 3.55, seek: 3.8, need: 'permissions' },
  { name: 'Hearing', at: 5.25, seek: 5.5, need: 'speech' },
  { name: 'Only my voice', at: 6.95, seek: 7.2, optional: true },
  { name: 'Voice', at: 8.67, seek: 8.9, need: 'voice' },
  { name: 'Try it', at: 10.33, seek: 10.6 },
]

const NEEDS: { id: Need | 'mac'; label: string; value: string; note?: string }[] = [
  { id: 'mac', label: 'Mac', value: 'macOS 10.15 or later, on Apple silicon or Intel' },
  { id: 'permissions', label: 'Permissions', value: 'Microphone, Accessibility and Screen Recording' },
  { id: 'speech', label: 'Speech model', value: 'Parakeet Small, 90 MB' },
  { id: 'voice', label: 'Voice', value: 'Caramel-2, 2.4 GB, needs Apple silicon' },
  {
    id: 'brain',
    label: 'Brain on this Mac',
    value: 'Apple silicon with 32 GB+ memory, and 19.2 GB of disk',
    note: 'Or use your ChatGPT plan or your own API key.',
  },
]

const stepAt = (t: number) => {
  let i = 0
  STEPS.forEach((s, n) => { if (t >= s.at) i = n })
  return i
}

export function Setup() {
  const video = useRef<AppVideoHandle>(null)
  const frame = useRef<HTMLDivElement>(null)
  const fills = useRef<(HTMLSpanElement | null)[]>([])
  const activeRef = useRef(0)
  const [active, setActive] = useState(0)
  const [said, setSaid] = useState('')

  // Stable on purpose: AppVideo re-binds its frame loop whenever this callback changes.
  const onTime = useCallback((t: number) => {
    const i = stepAt(t)
    if (i !== activeRef.current) {
      activeRef.current = i
      setActive(i)
    }
    const from = STEPS[i].at
    const to = STEPS[i + 1]?.at ?? LENGTH
    const progress = i + Math.min(1, Math.max(0, (t - from) / (to - from)))
    fills.current.forEach((f, n) => {
      if (f) f.style.transform = `scaleY(${Math.min(1, Math.max(0, progress - n)).toFixed(4)})`
    })
  }, [])

  // Picking a screen hands the recording to the visitor: it jumps there and holds still to be read.
  const pick = (i: number) => {
    const el = video.current?.el
    if (el && el.preload === 'none') el.preload = 'auto'
    video.current?.seek(STEPS[i].seek)
    if (el && !el.paused) frame.current?.querySelector<HTMLButtonElement>('video + button')?.click()
    setSaid(`Showing the ${STEPS[i].name} screen`)
  }

  const need = STEPS[active].need

  return (
    <Section
      id="setup"
      ground="frost"
      title="Set up in seven short steps"
      lede="Pick a brain, allow three permissions, choose a voice, then say your first request."
    >
      <div className="grid grid-cols-1 items-start gap-x-10 gap-y-10 md:grid-cols-[minmax(0,224px)_minmax(0,1fr)] xl:grid-cols-[224px_minmax(0,560px)_minmax(0,1fr)] xl:items-center xl:gap-x-12">
        <div className="md:order-2" ref={frame}>
          <MacWindow dark title="Set Up VeloDive" bodyClassName="overflow-hidden" className="w-full max-w-[560px]" aria-label="VeloDive’s setup window">
            {/* The recording carries its own window edge and traffic lights: trim them under this window's. */}
            <AppVideo
              ref={video}
              name="onboarding"
              label="VeloDive’s setup window, screen by screen"
              onTime={onTime}
              className="-mx-[0.28%] -mb-[0.28%] -mt-[3.9%] [&>button]:bottom-auto [&>button]:top-[calc(4.4%+12px)]"
            />
          </MacWindow>
        </div>

        <ol className="md:order-1" aria-label="Setup screens">
          {STEPS.map((s, i) => {
            const state = i < active ? 'done' : i === active ? 'now' : 'next'
            const last = i === STEPS.length - 1
            return (
              <li key={s.name} className="relative">
                {!last && (
                  <span className="pointer-events-none absolute left-[15px] top-6 h-full w-[2px] overflow-hidden rounded-full bg-[rgb(19_32_58/0.1)]" aria-hidden>
                    <span ref={(el) => { fills.current[i] = el }} className="block h-full w-full origin-top bg-deep" style={{ transform: 'scaleY(0)' }} />
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => pick(i)}
                  aria-current={state === 'now' ? 'step' : undefined}
                  className="press group relative isolate flex min-h-12 w-full items-center gap-3 text-left focus-visible:rounded-[14px]"
                >
                  <Node state={state} />
                  <span className="relative flex min-h-10 flex-1 flex-wrap items-center gap-x-2 rounded-[14px] px-3 py-1.5">
                    {state === 'now' && (
                      <motion.span
                        layoutId="setup-step"
                        className="absolute inset-0 -z-10 rounded-[14px] bg-white shadow-(--shadow-soft) ring-1 ring-[rgb(19_32_58/0.06)]"
                        transition={SPRING}
                        aria-hidden
                      />
                    )}
                    <span className="absolute inset-0 -z-20 rounded-[14px] transition-colors duration-200 group-hover:bg-[rgb(19_32_58/0.04)]" aria-hidden />
                    <span className={`whitespace-nowrap text-[16px] font-semibold transition-colors duration-200 ${state === 'now' ? 'text-ink' : 'text-ink-2'}`}>{s.name}</span>
                    {s.optional && <span className="text-[13px] text-ink-2">optional</span>}
                  </span>
                </button>
              </li>
            )
          })}
        </ol>

        <div className="md:order-3 md:col-span-2 xl:col-span-1">
          <div className="rounded-(--radius-card) bg-white p-5 shadow-(--shadow-soft) ring-1 ring-[rgb(19_32_58/0.06)] sm:p-6">
            <h3 className="h3 px-3 text-ink">What you need</h3>
            <dl className="mt-3 grid grid-cols-1 gap-1 md:grid-cols-2 xl:grid-cols-1">
              {NEEDS.map((n) => {
                const lit = n.id === need
                return (
                  <div key={n.id} className={`rounded-[14px] px-3 py-2.5 transition-colors duration-300 ${lit ? 'bg-mist' : ''}`}>
                    <dt className="text-[13px] font-medium text-ink-2">{n.label}</dt>
                    <dd className="mt-0.5 text-[15px] leading-snug text-ink">
                      {n.value}
                      {n.note && <span className="mt-1 block text-[14px] text-ink-2">{n.note}</span>}
                    </dd>
                  </div>
                )
              })}
            </dl>
          </div>
        </div>
      </div>
      <p className="sr-only" aria-live="polite">{said}</p>
    </Section>
  )
}

/** The setup window's own progress dots, upright: filled when passed, a ring on the screen showing. */
function Node({ state }: { state: 'done' | 'now' | 'next' }) {
  return (
    <span className="relative grid size-8 shrink-0 place-items-center" aria-hidden>
      <span
        className={`block size-[18px] rounded-full transition-[transform,background-color,box-shadow] duration-300 ease-(--ease-out) ${
          state === 'now'
            ? 'scale-100 bg-white shadow-[inset_0_0_0_5px_var(--color-deep),0_2px_8px_-2px_rgb(35_104_168/0.5)]'
            : state === 'done'
              ? 'scale-[0.6] bg-deep'
              : 'scale-[0.6] bg-frost shadow-[inset_0_0_0_2.5px_rgb(19_32_58/0.25)]'
        }`}
      />
    </span>
  )
}
