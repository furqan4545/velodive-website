import { lazy, Suspense, useEffect, useState } from 'react'
import { MenuBar } from '@/components/MenuBar'
import { Hero } from '@/sections/Hero'

// Everything under the hero loads in its own file right after the first screen is up.
const load = () => import('./Below')
const Sections = lazy(() => load().then((m) => ({ default: m.Sections })))
const Footer = lazy(() => load().then((m) => ({ default: m.Footer })))
const Preview = lazy(() => import('./Preview').then((m) => ({ default: m.Preview })))

export default function App() {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    // Start fetching the rest as soon as the hero has painted; render it once it's in.
    const go = () => setReady(true)
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }
    if (w.requestIdleCallback) w.requestIdleCallback(go, { timeout: 600 })
    else setTimeout(go, 200)
    void load()
  }, [])

  // A link to a section (#faq) opened before the rest arrived: jump there once it exists.
  useEffect(() => {
    if (!ready || !location.hash) return
    const t = setTimeout(() => document.querySelector(location.hash)?.scrollIntoView(), 400)
    return () => clearTimeout(t)
  }, [ready])

  if (import.meta.env.DEV && new URLSearchParams(location.search).has('s')) return (
      <Suspense fallback={null}>
        <Preview />
      </Suspense>
    )

  return (
    <>
      <MenuBar />
      <main id="main">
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
