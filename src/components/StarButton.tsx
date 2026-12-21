import { GlassButton } from '@/components/liquid-glass'
import { REPO, useRelease } from '@/lib/release'
import { track } from '@/lib/analytics'

/** "Star us on GitHub", with the repo's real star count once it has some. */
export function StarButton({ where, size = 'lg', iconOnly = false }: { where: string; size?: 'sm' | 'md' | 'lg'; iconOnly?: boolean }) {
  const rel = useRelease()
  const count = rel.stars > 0 ? (rel.stars >= 1000 ? `${(rel.stars / 1000).toFixed(1)}k` : String(rel.stars)) : null
  if (iconOnly)
    return (
      <GlassButton asChild size={size} className="w-10 !px-0">
        <a href={REPO} target="_blank" rel="noopener" aria-label="Star VeloDive on GitHub" onClick={() => track('star_clicked', { where })}>
          <StarGlyph />
        </a>
      </GlassButton>
    )
  return (
    <GlassButton asChild size={size} icon={<GitHubMark />}>
      <a href={REPO} target="_blank" rel="noopener" onClick={() => track('star_clicked', { where })}>
        Star us on GitHub
        {count && (
          <span className="num ml-0.5 inline-flex items-center gap-1 rounded-full bg-[rgb(19_32_58/0.08)] px-2 py-0.5 text-[13px] font-semibold">
            <StarGlyph small />
            {count}
          </span>
        )}
      </a>
    </GlassButton>
  )
}

function StarGlyph({ small }: { small?: boolean }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden fill="currentColor" className={small ? 'size-3' : 'size-[18px]'}>
      <path d="M8 1.2l2.03 4.12 4.55.66-3.29 3.21.78 4.53L8 11.58l-4.07 2.14.78-4.53L1.42 5.98l4.55-.66z" />
    </svg>
  )
}

function GitHubMark() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden fill="currentColor">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z" />
    </svg>
  )
}
