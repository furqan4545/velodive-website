import { useRef } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { GlassCard, GlassButton } from '@/components/liquid-glass'
import { hero, answerQuestion, run, startListening, stopDemo } from '@/demo/hero'
import { Waveform } from './Waveform'
import { soundStore } from '@/lib/voice'
import { isTouch } from '@/lib/keys'

/** VeloDive's bar, as on the Mac: it listens, says what it's doing, asks before risky steps, and says when it's done. */
export function VeloBar({ className = '' }: { className?: string }) {
  const s = hero.use()
  const speaking = soundStore.use((v) => v.speaking)
  const downAt = useRef(0)
  const busy = s.phase === 'transcribing' || s.phase === 'understanding' || s.phase === 'working'
  const touch = typeof window !== 'undefined' && isTouch()

  const press = (e: React.PointerEvent) => {
    if (e.button !== 0) return
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    downAt.current = performance.now()
    startListening()
  }
  const release = () => {
    if (!downAt.current) return
    const held = performance.now() - downAt.current
    downAt.current = 0
    void run(hero.get().selected, { listened: held > 450 })
  }

  const idle = s.phase === 'idle'
  const title = idle ? (touch ? 'Press and hold to talk' : 'Hold ⌃ control to talk') : s.title
  const sub = idle ? 'or pick something to say' : s.sub

  return (
    <GlassCard live tint={0.58} blur={8} className={`w-full rounded-[30px] ${className}`}>
      <div className="flex min-h-[68px] items-center gap-3 py-2.5 pl-2.5 pr-4">
        <button
          type="button"
          aria-label={s.phase === 'listening' ? 'Listening. Let go to send' : 'Hold to talk'}
          onPointerDown={press}
          onPointerUp={release}
          onPointerCancel={release}
          onKeyDown={(e) => {
            if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
              e.preventDefault()
              downAt.current = performance.now()
              startListening()
            }
          }}
          onKeyUp={(e) => (e.key === ' ' || e.key === 'Enter') && release()}
          className="press relative grid size-12 shrink-0 touch-none select-none place-items-center rounded-full"
        >
          <span
            className={`absolute inset-0 rounded-full transition-[background-color,box-shadow] duration-200 ${
              s.phase === 'listening' ? 'bg-deep shadow-[0_0_0_6px_rgb(114_181_236/0.35)]' : s.phase === 'done' ? 'bg-go' : s.phase === 'asking' ? 'bg-[#ff9f0a]' : s.phase === 'stopped' ? 'bg-ink-3' : 'bg-[#86a9dc]'
            }`}
          />
          <span className={`absolute inset-0 rounded-full bg-[linear-gradient(145deg,#72b5ec,#9a93c4)] transition-opacity duration-200 ${idle || busy ? 'opacity-100' : 'opacity-0'}`} />
          <span className="relative text-white">
            <StateIcon phase={s.phase} />
          </span>
        </button>

        <div className="min-w-0 flex-1" aria-live="polite">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.p
              key={title}
              className="truncate text-[15px] font-semibold leading-tight text-ink"
              initial={{ opacity: 0, y: 6, filter: 'blur(2px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -6, filter: 'blur(2px)', transition: { duration: 0.12 } }}
              transition={{ type: 'spring', bounce: 0, duration: 0.32 }}
            >
              {title}
            </motion.p>
          </AnimatePresence>
          {sub && <p className={`mt-0.5 truncate text-[13px] leading-snug text-ink-2 ${s.mono ? 'font-mono text-[12px]' : ''}`}>{sub}</p>}
        </div>

        {(s.phase === 'listening' || speaking) && <Waveform active={s.phase === 'listening'} bars={12} className="shrink-0" />}
        {busy && !speaking && (
          <button type="button" onClick={() => stopDemo()} className="press grid size-9 shrink-0 place-items-center rounded-full bg-[rgb(19_32_58/0.07)] text-ink-2 transition-colors hover:bg-[rgb(19_32_58/0.12)]" aria-label="Stop">
            <span className="size-3 rounded-[3px] bg-current" />
          </button>
        )}
      </div>

      <AnimatePresence initial={false}>
        {s.phase === 'asking' && (
          <motion.div
            className="flex justify-end gap-2 overflow-hidden px-3"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1, paddingBottom: 12 }}
            exit={{ height: 0, opacity: 0, paddingBottom: 0 }}
            transition={{ type: 'spring', bounce: 0, duration: 0.35 }}
          >
            <GlassButton size="md" material="tinted" className="bg-white text-ink" onClick={() => answerQuestion(false)}>Cancel</GlassButton>
            <GlassButton size="md" material="tinted" className="bg-deep text-white" onClick={() => answerQuestion(true)}>Confirm</GlassButton>
          </motion.div>
        )}
      </AnimatePresence>
    </GlassCard>
  )
}

function StateIcon({ phase }: { phase: string }) {
  if (phase === 'done')
    return (
      <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden><path d="m4.5 10.5 3.6 3.6 7.4-8" stroke="currentColor" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
    )
  if (phase === 'asking')
    return <span className="text-[19px] font-bold leading-none">?</span>
  if (phase === 'stopped') return <span className="block size-3.5 rounded-[3px] bg-current" />
  if (phase === 'transcribing' || phase === 'understanding' || phase === 'working')
    return (
      <span className="relative block size-5 animate-[vd-spin_0.9s_steps(8)_infinite]" aria-hidden>
        {Array.from({ length: 8 }, (_, i) => (
          <span key={i} className="absolute left-[9px] top-0 h-[6px] w-[2.2px] origin-[1.1px_10px] rounded-full bg-current" style={{ transform: `rotate(${i * 45}deg)`, opacity: 0.25 + (i / 8) * 0.75 }} />
        ))}
      </span>
    )
  return (
    <svg width="18" height="22" viewBox="0 0 18 22" aria-hidden>
      <rect x="5.5" y="1" width="7" height="12.5" rx="3.5" fill="currentColor" />
      <path d="M2 10.5a7 7 0 0 0 14 0M9 17.5V21" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </svg>
  )
}
