import { useId } from 'react'

/** VeloDive's mark: a V of two sharp blades, the left one longer, in the winter sky gradient. */
export function Mark({ className = '', title }: { className?: string; title?: string }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg viewBox="240 190 570 630" className={className} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <defs>
        <linearGradient id={`${id}l`} gradientUnits="userSpaceOnUse" x1="278" y1="214" x2="506" y2="796">
          <stop offset="0" stopColor="#72B5EC" />
          <stop offset="1" stopColor="#BDB6D3" />
        </linearGradient>
        <linearGradient id={`${id}r`} gradientUnits="userSpaceOnUse" x1="566" y1="742" x2="764" y2="330">
          <stop offset="0" stopColor="#BDB6D3" />
          <stop offset="1" stopColor="#94C2DE" />
        </linearGradient>
      </defs>
      <path fill={`url(#${id}l)`} d="M506 796C584.6 547.7 475.3 311.3 278 214C275.6 443.2 358.7 676.5 506 796Z" />
      <path fill={`url(#${id}r)`} d="M764 330C589.6 392.3 517.2 571.5 566 742C700.7 619.1 785.9 456.2 764 330Z" />
    </svg>
  )
}

/** The mark drawn in one colour (menu bar glyph). */
export function MarkGlyph({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="240 190 570 630" className={className} aria-hidden fill="currentColor">
      <path d="M506 796C630.4 529.8 516.7 295 278 214C251.7 452.6 332.5 686.7 506 796Z" />
      <path d="M764 330C554.4 375.3 485.4 556.2 566 742C719.2 628 806 465.8 764 330Z" />
    </svg>
  )
}
