/* Turns posts into complete, static HTML pages: readable without JavaScript, one page per address. */
import fs from 'node:fs'
import path from 'node:path'
import { Marked, type Tokens } from 'marked'
import { art, chart, clip, DMG, download, esc, REPO, shot } from './blocks.ts'
import type { Group, Post } from './content.ts'
import { HERO } from './hero.ts'

export const SITE = 'https://velodive.com'
const GROUPS: Record<Group, { title: string; lede: string }> = {
  alternatives: { title: 'Skydive alternatives', lede: 'What else can work your computer for you, and how each one compares.' },
  explained: { title: 'Skydive explained', lede: 'Price, limits, Windows, countries and safety, from OpenAI’s own pages.' },
  mac: { title: 'Do more with your Mac', lede: 'Working a Mac by voice, tidying files and running AI on your own machine.' },
}
const BLOG_TITLE = 'VeloDive blog: Skydive guides and Mac voice control'
const BLOG_DESC = 'Plain guides to OpenAI’s Skydive, its price, limits and free alternatives, and to working your Mac by voice. Written by the makers of VeloDive.'

const day = (d: string) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${d}T00:00:00Z`))
const idOf = (s: string) => s.toLowerCase().replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, '').replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70)
const plain = (s: string) => s.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*_`]/g, '')

/** Width and height of a WebP file, so pictures never make the page jump. */
export function webpSize(file: string) {
  if (!fs.existsSync(file)) return null
  const b = fs.readFileSync(file)
  const kind = b.toString('ascii', 12, 16)
  if (kind === 'VP8X') return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) }
  if (kind === 'VP8L') {
    const n = b.readUInt32LE(21)
    return { w: (n & 0x3fff) + 1, h: ((n >> 14) & 0x3fff) + 1 }
  }
  return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff }
}

/** Straight quotes to curly ones, in text only (never in tags, code or drawings). */
function smart(html: string) {
  let prev = ' '
  let skip = 0
  return html.replace(/<[^>]+>|[^<]+/g, (part) => {
    if (part[0] === '<') {
      if (/^<(code|pre|svg|script)\b/.test(part) && !part.endsWith('/>')) skip++
      else if (/^<\/(code|pre|svg|script)>/.test(part)) skip--
      else if (/^<\/?(p|li|h[1-6]|td|th|div|ul|ol|table|tr|figure|figcaption|dt|dd|blockquote|details|summary)\b/.test(part)) prev = ' '
      return part
    }
    if (skip) return part
    let out = ''
    for (const ch of part.replace(/&quot;/g, '"').replace(/&#39;/g, "'")) {
      const open = /[\s([{“‘–/-]/.test(prev)
      const c = ch === '"' ? (open ? '“' : '”') : ch === "'" ? (open ? '‘' : '’') : ch
      out += c
      prev = c
    }
    return out
  })
}

function link(href: string, text: string) {
  const out = /^https?:/.test(href) && !href.startsWith(SITE)
  return `<a href="${esc(href)}"${out ? ' target="_blank" rel="noopener"' : ''}>${text}</a>`
}

function renderer(root: string, where: string, toc: { id: string; text: string }[]) {
  const seen = new Map<string, number>()
  const md = new Marked({ gfm: true })
  md.use({
    extensions: [
      {
        name: 'block',
        level: 'block',
        start: (src: string) => src.match(/^::(clip|art|shot|download)/m)?.index,
        tokenizer(src: string) {
          const m = /^::(clip|art|shot|download)[ \t]*([a-z0-9-]*)[ \t]*(?:\n|$)/.exec(src)
          return m ? { type: 'block', raw: m[0], kind: m[1], name: m[2] } : undefined
        },
        renderer(t: Tokens.Generic) {
          if (t.kind === 'clip') return clip(t.name)
          if (t.kind === 'art') return art(t.name)
          if (t.kind === 'shot') return shot(t.name, (f) => webpSize(path.join(root, 'public', f)))
          return download()
        },
      },
    ],
    renderer: {
      heading(t) {
        const text = this.parser.parseInline(t.tokens)
        const base = idOf(text)
        const n = seen.get(base) ?? 0
        seen.set(base, n + 1)
        const id = n ? `${base}-${n + 1}` : base
        if (t.depth === 2) toc.push({ id, text: smart(text.replace(/<[^>]+>/g, '')) })
        return `<h${t.depth} id="${id}">${text}</h${t.depth}>\n`
      },
      link(t) {
        return link(t.href, this.parser.parseInline(t.tokens))
      },
      code(t) {
        if (t.lang === 'chart') return chart(t.text, where)
        return `<pre tabindex="0"><code>${esc(t.text)}</code></pre>`
      },
      table(t) {
        const cell = (c: Tokens.TableCell) => this.parser.parseInline(c.tokens)
        const head = t.header.map((c) => `<th scope="col">${cell(c)}</th>`).join('')
        const rows = t.rows.map((r) => `<tr>${r.map((c, i) => (i ? `<td>${cell(c)}</td>` : `<th scope="row">${cell(c)}</th>`)).join('')}</tr>`).join('')
        return `<div class="table" tabindex="0" role="region" aria-label="Table: ${esc(plain(t.header.map((h) => h.text).filter(Boolean).join(', ')))}"><table class="cols-${t.header.length}"><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div>`
      },
      blockquote(t) {
        return `<div class="note">${this.parser.parse(t.tokens)}</div>`
      },
    },
  })
  return md
}

/* ---------- the frame every page shares ---------- */

const MARK = `<svg viewBox="240 190 570 630" aria-hidden="true"><defs><linearGradient id="ml" gradientUnits="userSpaceOnUse" x1="278" y1="214" x2="506" y2="796"><stop offset="0" stop-color="#72B5EC"/><stop offset="1" stop-color="#BDB6D3"/></linearGradient><linearGradient id="mr" gradientUnits="userSpaceOnUse" x1="566" y1="742" x2="764" y2="330"><stop offset="0" stop-color="#BDB6D3"/><stop offset="1" stop-color="#94C2DE"/></linearGradient></defs><path fill="url(#ml)" d="M506 796C584.6 547.7 475.3 311.3 278 214C275.6 443.2 358.7 676.5 506 796Z"/><path fill="url(#mr)" d="M764 330C589.6 392.3 517.2 571.5 566 742C700.7 619.1 785.9 456.2 764 330Z"/></svg>`
const NAV: [string, string][] = [
  ['How it works', '/#how'],
  ['Safety', '/#asks'],
  ['Privacy', '/#private'],
  ['Setup', '/#setup'],
  ['Questions', '/#faq'],
  ['Blog', '/blog'],
]

function head(o: { title: string; desc: string; url: string; ogTitle: string; image: string; imageAlt: string; type: string; ld: object[]; extra?: string; entry: Entry }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(o.title)}</title>
<meta name="description" content="${esc(o.desc)}">
<meta name="author" content="VeloDive">
<meta name="robots" content="max-image-preview:large">
<meta name="color-scheme" content="light">
<meta name="theme-color" content="#6FB1EA">
<link rel="canonical" href="${o.url}">
<link rel="icon" href="/favicon-64.png" type="image/png" sizes="64x64">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="alternate" type="application/rss+xml" title="VeloDive blog" href="/blog/feed.xml">
<link rel="preload" href="/fonts/mona-sans-latin.woff2" as="font" type="font/woff2" crossorigin>
<meta property="og:type" content="${o.type}">
<meta property="og:site_name" content="VeloDive">
<meta property="og:url" content="${o.url}">
<meta property="og:title" content="${esc(o.ogTitle)}">
<meta property="og:description" content="${esc(o.desc)}">
<meta property="og:image" content="${o.image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(o.imageAlt)}">
<meta name="twitter:card" content="summary_large_image">
${o.extra ?? ''}${o.entry.css.map((c) => `<link rel="stylesheet" href="${c}">\n`).join('')}<script type="module" src="${o.entry.js}"></script>
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': o.ld }).replace(/</g, '\\u003c')}</script>
</head>`
}

function menu(current: boolean) {
  const items = NAV.map(([t, h]) => `<li><a href="${h}"${h === '/blog' ? (current ? ' aria-current="page"' : ' class="here"') : ''}>${t}</a></li>`).join('')
  return `<a class="skip-link" href="#main">Skip to content</a>
<header class="menubar"><nav aria-label="Main"><a class="brand" href="/" aria-label="VeloDive home"><img src="/app-icon-512.webp" alt="" width="24" height="24">VeloDive</a><ul class="links">${items}</ul><a class="btn btn-s" href="${DMG}" data-download="blog menu bar">Download</a><button type="button" class="burger" aria-label="Open menu" aria-expanded="false" aria-controls="menu-sheet"><svg width="20" height="14" viewBox="0 0 20 14" aria-hidden="true"><path class="m" d="M1 2h18M1 7h18M1 12h18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path class="x" d="M4 1l12 12M16 1L4 13" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button></nav></header>
<div id="menu-sheet" class="sheet" hidden><ul>${items}</ul></div>`
}

const FOOT_POSTS = ['openai-skydive-alternatives', 'is-chatgpt-skydive-free', 'velodive-vs-openai-skydive', 'control-mac-with-voice', 'organize-files-on-mac-with-ai']
function footer(posts: Post[]) {
  const li = (t: string, h: string) => `<li>${link(h, t)}</li>`
  return `<footer class="foot"><div class="wrap"><nav aria-label="More about VeloDive">
<div><a class="foot-brand" href="/">${MARK}VeloDive</a><p>Talk to your Mac. It does the work. Free and open source, for macOS 10.15 or later.</p></div>
<div><h2>Product</h2><ul>${NAV.slice(0, 5).map(([t, h]) => li(t, h)).join('')}</ul></div>
<div><h2>Guides</h2><ul>${FOOT_POSTS.map((s) => posts.find((p) => p.slug === s)).filter((p) => !!p).map((p) => li(esc(SHORT[p.slug] ?? p.title), `/blog/${p.slug}`)).join('')}${li('All posts', '/blog')}</ul></div>
<div><h2>Project</h2><ul>${li('GitHub repo', REPO)}${li('Using VeloDive guide', `${REPO}/blob/main/docs/USING.md`)}${li('MIT licence', `${REPO}/blob/main/LICENSE`)}</ul></div>
</nav><p class="legal">© 2026 VeloDive · MIT licence · Mac and macOS are trademarks of Apple Inc. ChatGPT and Skydive are OpenAI’s names, Claude is Anthropic’s, and Windows is Microsoft’s. VeloDive is not connected with any of them.</p></div></footer>`
}
/** Short names for the footer. */
const SHORT: Record<string, string> = {
  'openai-skydive-alternatives': 'Skydive alternatives',
  'is-chatgpt-skydive-free': 'Is Skydive free?',
  'velodive-vs-openai-skydive': 'VeloDive vs Skydive',
  'control-mac-with-voice': 'Control a Mac by voice',
  'organize-files-on-mac-with-ai': 'Tidy files with AI',
}

const BAND = `<section class="band" aria-labelledby="band-title"><div><h2 id="band-title">Try it on your Mac</h2><p>VeloDive is free and open source. Hold fn + Control, say what you want, and it does it.</p><p class="band-ctas"><a class="btn" href="${DMG}" data-download="blog end">Download for Mac</a><a class="btn btn-w" href="/">See how it works</a></p><p class="band-small">macOS 10.15 or later, 15 MB, signed and notarized by Apple.</p></div><img src="/app-icon-512.webp" alt="" width="200" height="200" loading="lazy"></section>`

function card(p: Post, o: { h: 2 | 3; eager?: boolean } = { h: 3 }) {
  return `<article class="card"><a href="/blog/${p.slug}"><span class="pic"><img src="/blog/img/${p.slug}-s.webp" width="720" height="480" alt="" ${o.eager ? '' : 'loading="lazy" '}decoding="async"></span><h${o.h}>${smart(esc(p.title))}</h${o.h}><p>${smart(esc(p.card))}</p></a></article>`
}

export type Entry = { js: string; css: string[] }
const ORG = { '@type': 'Organization', '@id': `${SITE}/#org`, name: 'VeloDive', url: `${SITE}/`, logo: { '@type': 'ImageObject', url: `${SITE}/app-icon-512.png`, width: 512, height: 512 }, sameAs: [REPO] }
const crumbs = (items: [string, string][]) => ({ '@type': 'BreadcrumbList', itemListElement: items.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) })

/* ---------- one post ---------- */

export function renderPost(p: Post, posts: Post[], root: string, entry: Entry) {
  const toc: { id: string; text: string }[] = []
  const md = renderer(root, p.slug, toc)
  const cut = p.body.search(/^## /m)
  const intro = smart(md.parse(cut < 0 ? p.body : p.body.slice(0, cut)) as string)
  const rest = cut < 0 ? '' : smart(md.parse(p.body.slice(cut)) as string)
  const url = `${SITE}/blog/${p.slug}`
  const og = `${SITE}/blog/og/${p.slug}.jpg`
  const inline = (s: string) => smart(md.parseInline(s) as string)
  if (p.faq.length) toc.push({ id: 'questions', text: 'More questions' })
  const list = toc.map((t) => `<li><a href="#${t.id}">${t.text}</a></li>`).join('')
  const next = p.related.map((s) => posts.find((x) => x.slug === s)).filter((x) => !!x)

  const ld: object[] = [
    {
      '@type': 'BlogPosting',
      '@id': `${url}#post`,
      headline: p.title,
      description: p.description,
      image: [og, `${SITE}/blog/img/${p.slug}.webp`],
      datePublished: `${p.date}T08:00:00Z`,
      dateModified: `${p.updated}T08:00:00Z`,
      author: { '@id': `${SITE}/#org` },
      publisher: { '@id': `${SITE}/#org` },
      mainEntityOfPage: url,
      isPartOf: { '@type': 'Blog', '@id': `${SITE}/blog#blog`, name: 'VeloDive blog', url: `${SITE}/blog` },
      articleSection: GROUPS[p.group].title,
      keywords: p.keyword,
      wordCount: p.words,
      inLanguage: 'en',
      citation: p.sources.map((s) => s.url),
    },
    crumbs([['VeloDive', `${SITE}/`], ['Blog', `${SITE}/blog`], [p.title, url]]),
    ORG,
  ]
  if (p.faq.length) ld.push({ '@type': 'FAQPage', '@id': `${url}#faq`, mainEntity: p.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: plain(f.a) } })) })

  return `${head({
    title: p.seoTitle, desc: p.description, url, ogTitle: p.title, image: og, imageAlt: p.title, type: 'article', ld, entry,
    extra: `<meta property="article:published_time" content="${p.date}T08:00:00Z">\n<meta property="article:modified_time" content="${p.updated}T08:00:00Z">\n`,
  })}
<body class="post" data-post="${p.slug}">
${menu(false)}
<main id="main">
<article>
<header class="top sky"><div class="wrap top-grid"><div>
<nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">VeloDive</a></li><li><a href="/blog">Blog</a></li></ol></nav>
<h1>${smart(esc(p.title))}</h1>
<p class="by">By VeloDive · <time datetime="${p.updated}">${p.updated === p.date ? '' : 'Updated '}${day(p.updated)}</time> · ${p.minutes} min read</p>
</div><img class="top-art" src="/blog/img/${p.slug}.webp" srcset="/blog/img/${p.slug}-s.webp 720w, /blog/img/${p.slug}.webp 1200w" sizes="(min-width: 960px) 460px, calc(100vw - 40px)" width="1200" height="800" alt="${esc(HERO[p.slug] ?? '')}" fetchpriority="high"></div></header>
<div class="wrap cols">
<div class="prose">
<div class="intro">${intro}</div>
${/\b(ours|we make|our own|our app|we build)\b/i.test(intro) ? '' : '<p class="own">VeloDive is our own app. We have no link with OpenAI.</p>'}
${p.takeaways.length ? `<section class="takeaways" aria-label="The short version"><p class="box-title">The short version</p><ul>${p.takeaways.map((t) => `<li>${inline(t)}</li>`).join('')}</ul></section>` : ''}
<details class="toc-m"><summary>On this page</summary><ol>${list}</ol></details>
${rest}
${p.faq.length ? `<h2 id="questions">More questions</h2><div class="faq">${p.faq.map((f) => `<h3>${inline(f.q)}</h3><p>${inline(f.a)}</p>`).join('')}</div>` : ''}
${p.sources.length ? `<section class="sources" aria-labelledby="sources"><h2 id="sources">Sources</h2><ul>${p.sources.map((s) => `<li>${link(s.url, smart(esc(s.title)))}<span>${smart(esc(s.publisher))}</span></li>`).join('')}</ul><p>All read on ${day(p.updated)}.</p></section>` : ''}
</div>
<aside class="side"><nav aria-label="On this page"><p class="box-title">On this page</p><ol>${list}</ol></nav></aside>
</div>
</article>
<div class="wrap">${BAND}</div>
<section class="wrap next" aria-labelledby="next-title"><h2 id="next-title">Read next</h2><div class="cards three">${next.map((n) => card(n)).join('')}</div></section>
</main>
${footer(posts)}
</body></html>`
}

/* ---------- the blog page ---------- */

export function renderIndex(posts: Post[], entry: Entry) {
  const [lead, ...others] = posts
  const url = `${SITE}/blog`
  const updated = posts.map((p) => p.updated).sort().at(-1)!
  const ld = [
    { '@type': 'Blog', '@id': `${url}#blog`, name: 'VeloDive blog', description: BLOG_DESC, url, inLanguage: 'en', dateModified: `${updated}T08:00:00Z`, publisher: { '@id': `${SITE}/#org` }, blogPost: posts.map((p) => ({ '@type': 'BlogPosting', headline: p.title, url: `${SITE}/blog/${p.slug}`, datePublished: `${p.date}T08:00:00Z`, dateModified: `${p.updated}T08:00:00Z`, author: { '@id': `${SITE}/#org` }, image: `${SITE}/blog/og/${p.slug}.jpg` })) },
    crumbs([['VeloDive', `${SITE}/`], ['Blog', url]]),
    ORG,
  ]
  const group = (g: Group) => {
    const list = others.filter((p) => p.group === g)
    return `<section class="group" aria-labelledby="g-${g}"><div class="group-head"><h2 id="g-${g}">${GROUPS[g].title}</h2><p>${GROUPS[g].lede}</p></div><div class="cards n${list.length}">${list.map((p) => card(p)).join('')}</div></section>`
  }
  return `${head({ title: BLOG_TITLE, desc: BLOG_DESC, url, ogTitle: 'The VeloDive blog', image: `${SITE}/blog/og/blog.jpg`, imageAlt: 'The VeloDive blog', type: 'website', ld, entry })}
<body class="index">
${menu(true)}
<main id="main">
<header class="top sky"><div class="wrap"><h1>Guides to Skydive, and to working your Mac by voice</h1><p class="lede">Straight answers on OpenAI’s Skydive, what else there is, and how to get your Mac to do things when you ask. By the makers of VeloDive.</p></div></header>
<div class="wrap index-body">
<article class="lead"><a href="/blog/${lead.slug}"><span class="pic"><img src="/blog/img/${lead.slug}.webp" width="1200" height="800" alt="" fetchpriority="high"></span><span class="lead-text"><h2>${smart(esc(lead.title))}</h2><p>${smart(esc(lead.description))}</p><span class="more">Read the guide</span></span></a></article>
${group('alternatives')}${group('explained')}${group('mac')}
${BAND}
</div>
</main>
${footer(posts)}
</body></html>`
}

/* ---------- files for search engines, feed readers and AI ---------- */

export function sitemap(posts: Post[], homeDate: string) {
  const newest = posts.map((p) => p.updated).sort().at(-1)!
  const u = (loc: string, mod: string, img?: string) => `  <url><loc>${loc}</loc><lastmod>${mod}</lastmod>${img ? `<image:image><image:loc>${img}</image:loc></image:image>` : ''}</url>`
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${[u(`${SITE}/`, homeDate), u(`${SITE}/blog`, newest), ...posts.map((p) => u(`${SITE}/blog/${p.slug}`, p.updated, `${SITE}/blog/img/${p.slug}.webp`))].join('\n')}
</urlset>
`
}

export function feed(posts: Post[]) {
  const rfc = (d: string) => new Date(`${d}T08:00:00Z`).toUTCString()
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>VeloDive blog</title><link>${SITE}/blog</link><description>${esc(BLOG_DESC)}</description><language>en</language><atom:link href="${SITE}/blog/feed.xml" rel="self" type="application/rss+xml"/>
${posts.map((p) => `<item><title>${esc(p.title)}</title><link>${SITE}/blog/${p.slug}</link><guid>${SITE}/blog/${p.slug}</guid><pubDate>${rfc(p.date)}</pubDate><description>${esc(p.description)}</description></item>`).join('\n')}
</channel></rss>
`
}

export function llms(base: string, posts: Post[]) {
  return `${base.trim()}

## Guides (${SITE}/blog)
${posts.map((p) => `- [${p.title}](${SITE}/blog/${p.slug}): ${p.description}`).join('\n')}
`
}
