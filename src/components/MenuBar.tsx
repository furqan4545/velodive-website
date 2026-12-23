import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { GlassButton } from '@/components/liquid-glass'
import { MarkGlyph } from './Mark'
import { hero } from '@/demo/hero'
import { DMG } from '@/lib/release'
import { track } from '@/lib/analytics'
import { StarButton } from './StarButton'

export const GITHUB = 'https://github.com/furqan4545/VeloDive'
const LINKS = [
  ['How it works', '#how'],
  ['Safety', '#asks'],
  ['Privacy', '#private'],
  ['Setup', '#setup'],
  ['Questions', '#faq'],
  ['Blog', '/blog'],
] as const

function useClock() {
  const fmt = () =>
    new Intl.DateTimeFormat(undefined, { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }).format(new Date()).replace(/,/g, '')
  const [t, setT] = useState(fmt)
  useEffect(() => {
    const id = setInterval(() => setT(fmt()), 15000)
    return () => clearInterval(id)
  }, [])
  return t
}

/** The site's nav is a macOS menu bar: clear over the sky, frosted once the page scrolls under it. */
export function MenuBar() {
  const [solid, setSolid] = useState(false)
  const [open, setOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  const sheet = useRef<HTMLDivElement>(null)
  const wasOpen = useRef(false)
  const clock = useClock()
  const phase = hero.use((s) => s.phase)
  const listening = phase === 'listening'
  const working = phase === 'transcribing' || phase === 'understanding' || phase === 'working' || phase === 'asking'

  useEffect(() => {
    const on = () => setSolid(window.scrollY > window.innerHeight * 0.72)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  // While the phone menu is open, the page behind it can't be reached: focus stays in the menu.
  useEffect(() => {
    if (!open) {
      if (wasOpen.current) toggle.current?.focus()
      wasOpen.current = false
      return
    }
    wasOpen.current = true
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', esc)
    document.documentElement.style.overflow = 'hidden'
    const behind = [document.getElementById('main'), document.querySelector('footer'), document.querySelector<HTMLElement>('.skip-link')].filter(Boolean) as HTMLElement[]
    behind.forEach((el) => (el.inert = true))
    const t = setTimeout(() => sheet.current?.querySelector('a')?.focus(), 30)
    return () => {
      clearTimeout(t)
      window.removeEventListener('keydown', esc)
      document.documentElement.style.overflow = ''
      behind.forEach((el) => (el.inert = false))
    }
  }, [open])

  return (
    <>
      <header
        className={`menubar fixed inset-x-0 top-0 z-50 h-(--menubar) transition-[background-color,box-shadow,backdrop-filter] duration-300 ${
          solid || open ? 'bg-[rgb(251_249_251/0.82)] shadow-[0_1px_0_rgb(19_32_58/0.08)] backdrop-blur-xl backdrop-saturate-150' : 'bg-[rgb(255_255_255/0.08)]'
        }`}
      >
        <nav aria-label="Main" className="mx-auto flex h-full max-w-[1440px] items-center gap-1 px-3 sm:px-5">
          <a href="#top" className="press mr-2 flex items-center gap-2 rounded-lg px-1.5 py-1 text-[15px] font-bold tracking-[-0.01em] text-ink" aria-label="VeloDive, back to top">
            <img src="/app-icon-512.webp" alt="" width="24" height="24" className="size-6 drop-shadow-[0_1px_2px_rgb(19_32_58/0.2)]" />
            VeloDive
          </a>
          <ul className="hidden items-center lg:flex">
            {LINKS.map(([label, href]) => (
              <li key={href}>
                <a href={href} className="press rounded-md px-2.5 py-1.5 text-[14px] font-medium text-ink/85 transition-colors hover:bg-[rgb(19_32_58/0.06)] hover:text-ink">
                  {label}
                </a>
              </li>
            ))}
          </ul>

          <div className="ml-auto flex items-center gap-1.5 sm:gap-3">
            <span
              className={`relative hidden h-6 items-center gap-1.5 rounded-full px-2 text-[12px] font-semibold transition-colors sm:flex ${listening ? 'bg-deep text-white' : working ? 'bg-[rgb(114_181_236/0.3)] text-ink' : 'text-ink/80'}`}
              aria-hidden
            >
              <MarkGlyph className="size-[15px]" />
              <AnimatePresence initial={false}>
                {(listening || working) && (
                  <motion.span initial={{ width: 0, opacity: 0 }} animate={{ width: 'auto', opacity: 1 }} exit={{ width: 0, opacity: 0 }} className="overflow-hidden whitespace-nowrap">
                    {listening ? 'Listening' : 'Working'}
                  </motion.span>
                )}
              </AnimatePresence>
            </span>
            <WifiGlyph />
            <span className="num hidden text-[13px] font-medium text-ink/80 md:inline">{clock}</span>
            <span className="hidden sm:inline-flex"><StarButton where="menu bar" size="md" iconOnly /></span>
            <GlassButton asChild size="md" material="tinted" className="bg-deep text-white">
              <a href={DMG} onClick={() => track('download_clicked', { where: 'menu bar' })}>Download</a>
            </GlassButton>
            <button
              ref={toggle}
              type="button"
              className="press grid size-11 place-items-center rounded-xl text-ink lg:hidden"
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              aria-controls="menu-sheet"
              onClick={() => setOpen((o) => !o)}
            >
              <svg width="20" height="14" viewBox="0 0 20 14" aria-hidden>
                <path d={open ? 'M3 1l14 12M17 1L3 13' : 'M1 2h18M1 7h18M1 12h18'} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" style={{ transition: 'd 200ms' }} />
              </svg>
            </button>
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={sheet}
            id="menu-sheet"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="fixed inset-0 z-40 bg-snow/95 px-6 pt-[calc(var(--menubar)+24px)] backdrop-blur-xl lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.16 } }}
            transition={{ duration: 0.22 }}
          >
            <ul className="flex flex-col gap-1">
              {LINKS.map(([label, href], i) => (
                <motion.li key={href} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.03 + i * 0.035, type: 'spring', bounce: 0, duration: 0.4 }}>
                  <a href={href} onClick={() => setOpen(false)} className="press flex min-h-14 items-center rounded-2xl px-3 font-display text-[28px] font-semibold tracking-[-0.02em] text-ink">
                    {label}
                  </a>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

function WifiGlyph() {
  return (
    <svg width="17" height="13" viewBox="0 0 17 13" className="hidden text-ink/80 sm:block" aria-hidden>
      <path d="M8.5 12.2 6.4 9.9a3 3 0 0 1 4.2 0z" fill="currentColor" />
      <path d="M3.9 7.4a6.6 6.6 0 0 1 9.2 0M1.3 4.7a10.3 10.3 0 0 1 14.4 0" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </svg>
  )
}
