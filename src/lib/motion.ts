import { useEffect, useRef, useState, type RefObject } from 'react'

export const EASE_OUT = [0.23, 1, 0.32, 1] as const
export const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const
export const SPRING = { type: 'spring', bounce: 0, duration: 0.45 } as const
export const SPRING_SNAPPY = { type: 'spring', bounce: 0, duration: 0.3 } as const

export const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function useReducedMotionPref() {
  const [rm, setRm] = useState(reducedMotion)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const on = () => setRm(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return rm
}

/** True while the element is at least `threshold` visible. */
export function useInView<T extends Element>(ref: RefObject<T | null>, threshold = 0.35, rootMargin = '0px') {
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold, rootMargin })
    io.observe(el)
    return () => io.disconnect()
  }, [ref, threshold, rootMargin])
  return inView
}

/** True once the element has been seen (never resets). */
export function useSeen<T extends Element>(ref: RefObject<T | null>, threshold = 0.3) {
  const v = useInView(ref, threshold)
  const seen = useRef(false)
  if (v) seen.current = true
  return seen.current || v
}

export const sleep = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    if (signal?.aborted) return reject(new DOMException('stopped', 'AbortError'))
    const t = setTimeout(resolve, ms)
    signal?.addEventListener('abort', () => {
      clearTimeout(t)
      reject(new DOMException('stopped', 'AbortError'))
    }, { once: true })
  })
