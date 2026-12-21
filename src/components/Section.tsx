import type { ReactNode } from 'react'

/** One idea per screen: a section with its h2 first, an optional line under it, then the work. */
export function Section({ id, title, lede, children, className = '', headClassName = '', wide, ground = 'snow' }: {
  id: string
  title: ReactNode
  lede?: ReactNode
  children?: ReactNode
  className?: string
  headClassName?: string
  wide?: boolean
  ground?: 'snow' | 'frost' | 'sky' | 'none'
}) {
  const bg = ground === 'frost' ? 'bg-frost' : ground === 'sky' ? 'sky-ground' : ground === 'snow' ? 'bg-snow' : ''
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`section ${bg} ${className}`}>
      {ground === 'sky' && (
        <>
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-[linear-gradient(to_bottom,#fbf9fb,rgb(251_249_251/0))]" />
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-[linear-gradient(to_top,#fbf9fb,rgb(251_249_251/0))]" />
        </>
      )}
      <div className={`relative ${wide ? 'mx-auto w-[min(1440px,100%-2*var(--gutter))]' : 'wrap'}`}>
        <div className={`section-head ${headClassName}`}>
          <h2 id={`${id}-title`} className="h2 text-ink">{title}</h2>
          {lede && <p className={`lede ${ground === 'sky' ? 'text-ink' : ''}`}>{lede}</p>}
        </div>
        {children}
      </div>
    </section>
  )
}
