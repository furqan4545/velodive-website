import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { reducedMotion } from '@/lib/motion'

export type AppVideoHandle = { seek: (t: number) => void; el: HTMLVideoElement | null }

/** A real recording of the VeloDive app (made from its own GIFs): loads near the screen, plays only
 *  while visible, rests on its first frame under Reduce Motion, and has a pause button. */
export const AppVideo = forwardRef<AppVideoHandle, {
  name: 'hud' | 'onboarding' | 'settings'
  label: string
  className?: string
  onTime?: (t: number) => void
}>(function AppVideo({ name, label, className = '', onTime }, ref) {
  const v = useRef<HTMLVideoElement>(null)
  const [paused, setPaused] = useState(true)
  const [src, setSrc] = useState(false)
  const userPaused = useRef(false)

  useImperativeHandle(ref, () => ({
    seek: (t: number) => {
      if (!v.current) return
      v.current.currentTime = t
      onTime?.(t)
    },
    el: v.current,
  }))

  useEffect(() => {
    const el = v.current!
    const near = new IntersectionObserver(([e]) => e.isIntersecting && setSrc(true), { rootMargin: '600px' })
    const seen = new IntersectionObserver(([e]) => {
      if (reducedMotion() || userPaused.current) return
      if (e.isIntersecting) void el.play().catch(() => {})
      else el.pause()
    }, { threshold: 0.35 })
    near.observe(el)
    seen.observe(el)
    return () => { near.disconnect(); seen.disconnect() }
  }, [])

  useEffect(() => {
    const el = v.current!
    let raf = 0
    const tick = () => { onTime?.(el.currentTime); raf = requestAnimationFrame(tick) }
    const on = () => { setPaused(false); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick) }
    const off = () => { setPaused(true); cancelAnimationFrame(raf); onTime?.(el.currentTime) }
    el.addEventListener('play', on)
    el.addEventListener('pause', off)
    return () => { el.removeEventListener('play', on); el.removeEventListener('pause', off); cancelAnimationFrame(raf) }
  }, [onTime])

  const toggle = () => {
    const el = v.current!
    if (el.paused) { userPaused.current = false; void el.play() } else { userPaused.current = true; el.pause() }
  }

  return (
    <div className={`group relative ${className}`}>
      <video
        ref={v}
        className="block h-auto w-full"
        muted
        loop
        playsInline
        preload="none"
        poster={`/media/${name}-poster.webp`}
        aria-label={label}
      >
        {src && <source src={`/media/${name}.webm`} type="video/webm" />}
        {src && <source src={`/media/${name}.mp4`} type="video/mp4" />}
      </video>
      <button
        type="button"
        onClick={toggle}
        className="press absolute bottom-3 right-3 grid size-11 place-items-center rounded-full bg-[rgb(14_21_34/0.55)] text-white opacity-80 backdrop-blur-md transition-opacity hover:opacity-100 focus-visible:opacity-100"
        aria-label={paused ? `Play ${label}` : `Pause ${label}`}
      >
        {paused ? (
          <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden><path d="M3 1.6v8.8L10.4 6z" fill="currentColor" /></svg>
        ) : (
          <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden><path d="M3 2v8M9 2v8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
        )}
      </button>
    </div>
  )
})
