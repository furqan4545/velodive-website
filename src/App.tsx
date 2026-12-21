import { lazy, Suspense, useEffect, useState } from 'react'
import { MenuBar } from '@/components/MenuBar'
import { Hero } from '@/sections/Hero'
import { startAnalytics, track } from '@/lib/analytics'

// Everything under the hero loads in its own file right after the first screen is up.
const load = () => import('./Below')
const Sections = lazy(() => load().then((m) => ({ default: m.Sections })))
const Footer = lazy(() => load().then((m) => ({ default: m.Footer })))
const Preview = lazy(() => import('./Preview').then((m) => ({ default: m.Preview })))

export default function App() {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    // Start fetching the rest as soon as the hero has painted; render it once it's in.
    const go = () => {
      setReady(true)
      startAnalytics()
    }
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }
    if (w.requestIdleCallback) w.requestIdleCallback(go, { timeout: 600 })
    else setTimeout(go, 200)
    void load()
  }, [])

  // How far down people get: each section counts once per visit, the first time half of it is on screen.
  useEffect(() => {
    if (!ready) return
    const seen = new Set<string>()
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          const id = (e.target as HTMLElement).id
          if (e.isIntersecting && id && !seen.has(id)) {
            seen.add(id)
            track('section_viewed', { section: id })
          }
        }),
      { threshold: 0.35 },
    )
    const t = setTimeout(() => document.querySelectorAll('main > section[id]').forEach((s) => io.observe(s)), 600)
    return () => {
      clearTimeout(t)
      io.disconnect()
    }
  }, [ready])

  // The page under the hero arrives a moment late, so keep the scroll position ourselves on reload and Back.
  useEffect(() => {
    history.scrollRestoration = 'manual'
    const save = () => sessionStorage.setItem('vd-scroll', String(Math.round(window.scrollY)))
    window.addEventListener('pagehide', save)
    return () => window.removeEventListener('pagehide', save)
  }, [])

  if (import.meta.env.DEV && new URLSearchParams(location.search).has('s')) return (
      <Suspense fallback={null}>
        <Preview />
      </Suspense>
    )

  return (
    <>
      <MenuBar />
      <main id="main" className="relative isolate">
        <Hero />
        {ready && (
          <Suspense fallback={<div className="min-h-[100svh]" aria-hidden />}>
            <Sections />
          </Suspense>
        )}
      </main>
      {ready && (
        <Suspense fallback={null}>
          <Footer />
        </Suspense>
      )}
    </>
  )
}
