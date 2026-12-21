import { useKeyDown } from '@/lib/keys'

const LABEL: Record<string, string> = { Control: '⌃', Alt: '⌥', Meta: '⌘', Shift: '⇧', Escape: 'esc', fn: 'fn' }

/** A key cap that presses down when the visitor holds the same key on their keyboard. */
export function Keycap({ k, label, down, className = '', wide }: { k: string; label?: string; down?: boolean; className?: string; wide?: boolean }) {
  const real = useKeyDown(k)
  const text = label ?? LABEL[k] ?? k.toUpperCase()
  return (
    <kbd className={`cap ${wide ? 'px-[0.7em]' : ''} ${className}`} data-down={down || real ? 'true' : 'false'}>
      {text}
    </kbd>
  )
}
