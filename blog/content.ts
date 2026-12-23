/* Reads content/blog/*.md: front matter, the body, and the numbers the pages need. */
import fs from 'node:fs'
import path from 'node:path'
import { parse } from 'yaml'

export type Group = 'alternatives' | 'explained' | 'mac'
export type Post = {
  title: string
  seoTitle: string
  description: string
  slug: string
  keyword: string
  group: Group
  date: string
  updated: string
  card: string
  takeaways: string[]
  related: string[]
  faq: { q: string; a: string }[]
  sources: { title: string; publisher: string; url: string }[]
  body: string
  words: number
  minutes: number
}

/** The order posts are listed in, on the blog page, in the sitemap and in the feed. */
export const ORDER = [
  'openai-skydive-alternatives',
  'velodive-vs-openai-skydive',
  'freefall-vs-velodive',
  'is-openai-skydive-open-source',
  'is-chatgpt-skydive-free',
  'chatgpt-skydive-usage-limits',
  'how-to-use-chatgpt-skydive-mac',
  'chatgpt-skydive-windows',
  'is-chatgpt-skydive-safe',
  'skydive-vs-claude-computer-use',
  'skydive-europe-uk',
  'control-mac-with-voice',
  'organize-files-on-mac-with-ai',
  'best-ai-agents-for-mac',
  'local-ai-computer-use-mac',
]

const iso = (v: unknown) => (v instanceof Date ? v.toISOString().slice(0, 10) : String(v))

export function readPosts(root: string): Post[] {
  const dir = path.join(root, 'content/blog')
  const posts = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .map((f) => {
      const raw = fs.readFileSync(path.join(dir, f), 'utf8')
      const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(raw)
      if (!m) throw new Error(`${f}: no front matter`)
      const d = parse(m[1]) as Partial<Post>
      const slug = f.replace(/\.md$/, '')
      for (const k of ['title', 'seoTitle', 'description', 'group', 'date', 'card'] as const) if (!d[k]) throw new Error(`${f}: "${k}" is missing`)
      if (d.slug !== slug) throw new Error(`${f}: slug is "${d.slug}"`)
      const body = m[2].trim()
      const words = body.replace(/```[\s\S]*?```/g, ' ').replace(/[^\p{L}\p{N}'’-]+/gu, ' ').trim().split(/\s+/).length
      return {
        ...d,
        slug,
        card: /[.?!]$/.test(d.card!) ? d.card! : `${d.card}.`,
        date: iso(d.date),
        updated: iso(d.updated ?? d.date),
        takeaways: d.takeaways ?? [],
        related: d.related ?? [],
        faq: d.faq ?? [],
        sources: d.sources ?? [],
        body,
        words,
        minutes: Math.max(2, Math.round(words / 220)),
      } as Post
    })
  const at = (s: string) => (ORDER.includes(s) ? ORDER.indexOf(s) : ORDER.length)
  posts.sort((a, b) => at(a.slug) - at(b.slug) || b.date.localeCompare(a.date))
  const slugs = new Set(posts.map((p) => p.slug))
  for (const p of posts) {
    for (const r of p.related) if (!slugs.has(r)) throw new Error(`${p.slug}: related post "${r}" does not exist`)
    for (const [, s] of p.body.matchAll(/\]\(\/blog\/([a-z0-9-]+)/g)) if (!slugs.has(s)) throw new Error(`${p.slug}: links to /blog/${s}, which does not exist`)
  }
  return posts
}
