import { useEffect, useRef } from 'react'
import { reducedMotion } from '@/lib/motion'
import { soundStore } from '@/lib/voice'

/** The listening waveform: 14 bars from summed sines (heyclicky's recipe), or VeloDive's real voice level when it talks. */
export function Waveform({ active, bars = 14, className = '', color = 'var(--color-deep)' }: { active: boolean; bars?: number; className?: string; color?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const kids = Array.from(el.children) as HTMLElement[]
    let raf = 0
    let amp = active ? 1 : 0
    const seed = Math.random() * 10
    const rm = reducedMotion()
    const tick = (now: number) => {
      const t = now / 1000
      const level = soundStore.get().level
      const target = active ? 1 : level > 0.02 ? 0.4 + level : 0
      amp += (target - amp) * 0.16
      kids.forEach((k, n) => {
        const env = 0.5 + 0.5 * Math.abs(0.7 * Math.sin(1.9 * t) + 0.3 * Math.sin(0.8 * t + 1.3))
        const w = Math.abs(0.46 * Math.sin(5 * t + 1.1 * n) + 0.33 * Math.sin(8.3 * t + 1.9 * n + seed) + 0.25 * Math.sin(12.1 * t - 0.7 * n))
        const edge = Math.sin(((n + 0.5) / kids.length) * Math.PI)
        const h = 0.18 + (rm ? 0.3 : (0.13 + 0.72 * amp) * env * w) * edge
        k.style.transform = `scaleY(${Math.min(1, h).toFixed(3)})`
      })
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [active])
  return (
    <div ref={ref} className={`flex h-7 items-center gap-[3px] ${className}`} aria-hidden>
      {Array.from({ length: bars }, (_, i) => (
        <span key={i} className="h-full w-[3px] origin-center rounded-full" style={{ background: color, transform: 'scaleY(0.18)' }} />
      ))}
    </div>
  )
}
