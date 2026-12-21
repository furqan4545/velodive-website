import { useEffect, useState } from 'react'

/** Which keys the visitor is holding right now, by KeyboardEvent.key (lower-case). */
const held = new Set<string>()
const subs = new Set<() => void>()
let wired = false
function wire() {
  if (wired || typeof window === 'undefined') return
  wired = true
  const norm = (e: KeyboardEvent) => (e.key.length === 1 ? e.key.toLowerCase() : e.key)
  window.addEventListener('keydown', (e) => { held.add(norm(e)); if (e.code.startsWith('Key')) held.add(e.code.slice(3).toLowerCase()); subs.forEach((f) => f()) })
  window.addEventListener('keyup', (e) => { held.delete(norm(e)); if (e.code.startsWith('Key')) held.delete(e.code.slice(3).toLowerCase()); if (e.key === 'Control' || e.key === 'Alt') held.clear(); subs.forEach((f) => f()) })
  window.addEventListener('blur', () => { held.clear(); subs.forEach((f) => f()) })
}

export function useKeyDown(key: string) {
  const [down, setDown] = useState(false)
  useEffect(() => {
    wire()
    const f = () => setDown(held.has(key) || held.has(key.toLowerCase()))
    subs.add(f)
    return () => { subs.delete(f) }
  }, [key])
  return down
}

export const isMac = () => typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)
export const isTouch = () => typeof window !== 'undefined' && window.matchMedia('(hover: none), (pointer: coarse)').matches
