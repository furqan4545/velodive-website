import type { CSSProperties, ReactNode } from 'react'

type Props = {
  title?: ReactNode
  toolbar?: ReactNode
  children?: ReactNode
  className?: string
  bodyClassName?: string
  style?: CSSProperties
  dark?: boolean
  active?: boolean
  /** A window behind the one in front: its content fades out so no cut-off words peek past the front window. */
  quiet?: boolean
  'aria-label'?: string
}

/** A macOS window: traffic lights, a title, an optional toolbar row, and a body. Light by default. */
export function MacWindow({ title, toolbar, children, className = '', bodyClassName = '', style, dark, active = true, quiet = false, ...rest }: Props) {
  const fade = `transition-opacity duration-300 ${quiet ? 'opacity-0' : 'opacity-100'}`
  return (
    <div
      className={`relative flex flex-col overflow-hidden rounded-(--radius-window) ${dark ? 'bg-[#1c2230] text-white ring-1 ring-white/10' : 'bg-white text-ink ring-1 ring-[rgb(19_32_58/0.10)]'} shadow-(--shadow-window) ${className}`}
      style={style}
      role="group"
      {...rest}
    >
      <div className={`relative flex h-9 shrink-0 items-center gap-3 px-3.5 ${dark ? 'bg-white/[0.04]' : 'bg-[#f6f7f9]'} ${toolbar ? '' : dark ? 'border-b border-white/10' : 'border-b border-[rgb(19_32_58/0.07)]'}`}>
        <div className="flex gap-[7px]" aria-hidden>
          {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => (
            <span key={c} className="size-3 rounded-full ring-1 ring-black/10" style={{ background: active ? c : dark ? '#4a5263' : '#dcdfe5' }} />
          ))}
        </div>
        {title != null && (
          <div className={`pointer-events-none absolute inset-x-0 text-center text-[13px] font-semibold ${dark ? 'text-white/80' : 'text-ink-2'}`}>{title}</div>
        )}
      </div>
      {toolbar && <div className={`shrink-0 ${fade} ${dark ? 'border-b border-white/10 bg-white/[0.04]' : 'border-b border-[rgb(19_32_58/0.07)] bg-[#f6f7f9]'}`}>{toolbar}</div>}
      <div className={`relative min-h-0 flex-1 ${fade} ${bodyClassName}`} aria-hidden={quiet || undefined}>{children}</div>
    </div>
  )
}
