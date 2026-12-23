/* The blog's only script: loops that play while you can see them, the contents list, the phone menu and the
   download count. Every page reads fine without it. */
import './blog.css'
import './art.css'
import { startAnalytics, track } from '@/lib/analytics'

const root = document.documentElement
root.classList.add('js')
const post = document.body.dataset.post ?? 'index'
const still = matchMedia('(prefers-reduced-motion: reduce)')

/* Loops and drawings: play in view, stop out of view, and obey the button. */
const frames = document.querySelectorAll<HTMLElement>('[data-clip], [data-art]')
const wants = new WeakMap<HTMLElement, boolean>()
const seen = new WeakSet<HTMLElement>()
function set(frame: HTMLElement, on: boolean) {
  const video = frame.querySelector('video')
  if (video) {
    if (on) void video.play().catch(() => frame.classList.add('paused'))
    else video.pause()
  }
  frame.classList.toggle('run', on)
}
function label(frame: HTMLElement) {
  const on = wants.get(frame)
  frame.classList.toggle('paused', !on)
  frame.querySelector('[data-playpause]')?.setAttribute('aria-label', on ? 'Pause the animation' : 'Play the animation')
}
const view = new IntersectionObserver(
  (entries) =>
    entries.forEach((e) => {
      const frame = e.target as HTMLElement
      if (e.isIntersecting) seen.add(frame)
      else seen.delete(frame)
      set(frame, e.isIntersecting && !!wants.get(frame))
    }),
  { threshold: 0.35 },
)
frames.forEach((frame) => {
  wants.set(frame, !still.matches)
  label(frame)
  frame.querySelector('[data-playpause]')?.addEventListener('click', () => {
    wants.set(frame, !wants.get(frame))
    label(frame)
    set(frame, !!wants.get(frame) && seen.has(frame))
  })
  view.observe(frame)
})

/* The contents list marks the part you are reading. */
const links = new Map([...document.querySelectorAll<HTMLAnchorElement>('.side a')].map((a) => [a.hash.slice(1), a]))
const heads = [...document.querySelectorAll<HTMLElement>('.prose h2[id]')].filter((h) => links.has(h.id))
if (heads.length) {
  let now = ''
  const mark = () => {
    const past = heads.filter((h) => h.getBoundingClientRect().top < innerHeight * 0.3)
    const id = past.at(-1)?.id ?? ''
    if (id === now) return
    links.get(now)?.removeAttribute('aria-current')
    links.get(id)?.setAttribute('aria-current', 'true')
    now = id
  }
  let queued = false
  addEventListener('scroll', () => {
    if (queued) return
    queued = true
    requestAnimationFrame(() => {
      queued = false
      mark()
    })
  }, { passive: true })
  mark()
}

/* The phone menu. While it is open the page behind it can't be reached. */
const burger = document.querySelector<HTMLButtonElement>('.burger')
const sheet = document.getElementById('menu-sheet')
if (burger && sheet) {
  const behind = [document.querySelector('main'), document.querySelector('footer')] as (HTMLElement | null)[]
  const open = (on: boolean) => {
    sheet.hidden = !on
    burger.setAttribute('aria-expanded', String(on))
    burger.setAttribute('aria-label', on ? 'Close menu' : 'Open menu')
    root.style.overflow = on ? 'hidden' : ''
    behind.forEach((el) => {
      if (el) el.inert = on
    })
    if (on) sheet.querySelector('a')?.focus()
  }
  burger.addEventListener('click', () => open(!!sheet.hidden))
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || sheet.hidden) return
    open(false)
    burger.focus()
  })
  matchMedia('(min-width: 1024px)').addEventListener('change', (e) => e.matches && open(false))
}

document.addEventListener('click', (e) => {
  const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[data-download]')
  if (a) track('download_clicked', { where: a.dataset.download, post })
})

const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback
if (idle) idle(startAnalytics, { timeout: 1500 })
else setTimeout(startAnalytics, 400)
