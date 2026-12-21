import { motion, AnimatePresence } from 'motion/react'

export type CursorState = { x: number; y: number; visible: boolean; clicks: number; label?: string }

/** VeloDive's glowing AI cursor: it shows where VeloDive acts, while your own pointer stays yours. */
export function AiCursor({ x, y, visible, clicks, label = 'VeloDive' }: CursorState) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="pointer-events-none absolute left-0 top-0 z-40"
          initial={{ opacity: 0, x, y, scale: 0.9 }}
          animate={{ opacity: 1, x, y, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.18 } }}
          transition={{ x: { type: 'spring', bounce: 0, duration: 0.7 }, y: { type: 'spring', bounce: 0, duration: 0.7 }, opacity: { duration: 0.2 } }}
          aria-hidden
        >
          <span key={clicks} className="absolute -left-4 -top-4 size-8 rounded-full border-2 border-sky" style={{ animation: clicks ? 'vd-ripple 520ms var(--ease-out) forwards' : 'none', opacity: 0 }} />
          <svg width="26" height="30" viewBox="0 0 26 30" className="relative -left-[3px] -top-[2px] drop-shadow-[0_2px_6px_rgba(35,104,168,0.45)]">
            <defs>
              <linearGradient id="vd-cur" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#72B5EC" />
                <stop offset="1" stopColor="#9A93C4" />
              </linearGradient>
            </defs>
            <path d="M3 2.5 L3 24 L9 18.4 L13.2 27.6 L17.2 25.8 L13.1 16.8 L21.4 16.8 Z" fill="url(#vd-cur)" stroke="#fff" strokeWidth="1.8" strokeLinejoin="round" />
          </svg>
          <span className="absolute left-5 top-6 whitespace-nowrap rounded-full bg-[linear-gradient(120deg,#5fa7e4,#9a93c4)] px-2 py-[3px] text-[11px] font-semibold leading-none text-white shadow-[0_4px_12px_rgba(35,104,168,0.35)]">
            {label}
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
