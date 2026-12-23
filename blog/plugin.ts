/* Vite plugin for the blog. While you write: /blog is rendered fresh on every request. On build: every post
   becomes its own HTML file, with the sitemap, the feed and llms.txt made from the same list. */
import fs from 'node:fs'
import path from 'node:path'
import type { Plugin } from 'vite'
import { readPosts } from './content.ts'
import { feed, llms, renderIndex, renderPost, sitemap, type Entry } from './render.ts'

const ENTRY = 'src/blog/main.ts'
/** Change this when the home page changes. */
const HOME_UPDATED = '2026-12-24'

export function blog(): Plugin {
  let root = process.cwd()
  return {
    name: 'velodive-blog',
    config: () => ({ build: { rollupOptions: { input: { index: path.resolve('index.html'), blog: path.resolve(ENTRY) } } } }),
    configResolved(c) {
      root = c.root
    },
    configureServer(server) {
      server.watcher.add(path.join(root, 'content/blog'))
      server.watcher.on('change', (f) => f.includes('content/blog') && server.ws.send({ type: 'full-reload' }))
      server.middlewares.use(async (req, res, next) => {
        const url = (req.url ?? '').split(/[?#]/)[0].replace(/\/$/, '')
        const m = /^\/blog(?:\/([a-z0-9-]+))?$/.exec(url)
        if (!m) return next()
        try {
          const posts = readPosts(root)
          const entry: Entry = { js: `/${ENTRY}`, css: ['/src/blog/blog.css', '/src/blog/art.css'] }
          const post = posts.find((p) => p.slug === m[1])
          if (m[1] && !post) return next()
          const html = post ? renderPost(post, posts, root, entry) : renderIndex(posts, entry)
          res.setHeader('Content-Type', 'text/html; charset=utf-8')
          res.end(await server.transformIndexHtml(url, html))
        } catch (e) {
          next(e)
        }
      })
    },
    generateBundle(_, bundle) {
      const posts = readPosts(root)
      const chunk = Object.values(bundle).find((c) => c.type === 'chunk' && c.isEntry && c.name === 'blog')
      if (!chunk || chunk.type !== 'chunk') throw new Error('The blog script was not built')
      const css = [...((chunk as { viteMetadata?: { importedCss: Set<string> } }).viteMetadata?.importedCss ?? [])].map((f) => `/${f}`)
      if (!css.length) throw new Error('The blog styles were not built')
      const entry: Entry = { js: `/${chunk.fileName}`, css }
      const emit = (fileName: string, source: string) => this.emitFile({ type: 'asset', fileName, source })
      for (const p of posts) {
        for (const f of [`img/${p.slug}.webp`, `img/${p.slug}-s.webp`, `og/${p.slug}.jpg`]) if (!fs.existsSync(path.join(root, 'public/blog', f))) throw new Error(`public/blog/${f} is missing`)
        emit(`blog/${p.slug}.html`, renderPost(p, posts, root, entry))
      }
      emit('blog/index.html', renderIndex(posts, entry))
      emit('blog/feed.xml', feed(posts))
      emit('sitemap.xml', sitemap(posts, HOME_UPDATED))
      emit('llms.txt', llms(fs.readFileSync(path.join(root, 'content/llms.txt'), 'utf8'), posts))
    },
  }
}
