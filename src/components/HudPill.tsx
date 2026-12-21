import { AnimatePresence, motion } from 'motion/react'
import type { ReactNode } from 'react'
import { Waveform } from './Waveform'

export type HudPhase = 'idle' | 'listening' | 'working' | 'asking' | 'done' | 'stopped' | 'ignored'

/** A still, presentational copy of VeloDive's bar for sections other than the hero (light glass look in plain CSS,
 *  because it sits inside cards and windows). Pass `actions` for a question's buttons. */
export function HudPill({ phase, title, sub, mono, speaking, actions, className = '' }: {
  phase: HudPhase
  title: string
  sub?: string
  mono?: boolean
  speaking?: boolean
  actions?: ReactNode
  className?: string
}) {
  const dot =
    phase === 'listening' ? 'bg-deep' : phase === 'done' ? 'bg-go' : phase === 'asking' ? 'bg-[#ff9f0a]' : phase === 'stopped' || phase === 'ignored' ? 'bg-ink-3' : 'bg-[#86a9dc] bg-[linear-gradient(145deg,#72b5ec,#9a93c4)]'
  return (
    <div className={`w-full min-w-0 rounded-[26px] bg-white/80 shadow-[0_1px_0_rgb(255_255_255/0.8)_inset,0_0_0_1px_rgb(19_32_58/0.08),0_14px_36px_-10px_rgb(19_32_58/0.28)] ${className}`}>
      <div className="flex min-h-[60px] items-center gap-3 py-2 pl-2 pr-4">
        <span className={`grid size-11 shrink-0 place-items-center rounded-full text-white ${dot}`} aria-hidden>
          {phase === 'done' ? (
            <svg width="18" height="18" viewBox="0 0 20 20"><path d="m4.5 10.5 3.6 3.6 7.4-8" stroke="currentColor" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          ) : phase === 'asking' ? (
            <span className="text-[18px] font-bold leading-none">?</span>
          ) : phase === 'working' ? (
            <span className="relative block size-5 animate-[vd-spin_0.9s_steps(8)_infinite]">
              {Array.from({ length: 8 }, (_, i) => (
                <span key={i} className="absolute left-[9px] top-0 h-[6px] w-[2.2px] origin-[1.1px_10px] rounded-full bg-current" style={{ transform: `rotate(${i * 45}deg)`, opacity: 0.25 + (i / 8) * 0.75 }} />
              ))}
            </span>
          ) : phase === 'stopped' || phase === 'ignored' ? (
            <span className="block size-3 rounded-[3px] bg-current" />
          ) : (
            <svg width="16" height="20" viewBox="0 0 18 22"><rect x="5.5" y="1" width="7" height="12.5" rx="3.5" fill="currentColor" /><path d="M2 10.5a7 7 0 0 0 14 0M9 17.5V21" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" /></svg>
          )}
        </span>
        <div className="min-w-0 flex-1">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.p
              key={title}
              className="truncate text-[15px] font-semibold leading-tight text-ink"
              initial={{ opacity: 0, y: 6, filter: 'blur(2px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -6, transition: { duration: 0.12 } }}
              transition={{ type: 'spring', bounce: 0, duration: 0.32 }}
            >
              {title}
            </motion.p>
          </AnimatePresence>
          {sub && <p className={`mt-0.5 truncate text-[13px] text-ink-2 ${mono ? 'font-mono text-[12px]' : ''}`}>{sub}</p>}
        </div>
        {(phase === 'listening' || speaking) && <Waveform active={phase === 'listening'} bars={10} />}
      </div>
      {actions && <div className="flex justify-end gap-2 px-3 pb-3">{actions}</div>}
    </div>
  )
}
