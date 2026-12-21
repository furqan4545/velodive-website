import { useLayoutEffect } from 'react'
import { HowItRuns } from '@/sections/HowItRuns'
import { SeesScreen } from '@/sections/SeesScreen'
import { Background } from '@/sections/Background'
import { Asks } from '@/sections/Asks'
import { Voice } from '@/sections/Voice'
import { Private } from '@/sections/Private'
import { Setup } from '@/sections/Setup'
import { Freefall } from '@/sections/Freefall'
import { Compare } from '@/sections/Compare'
import { GetIt } from '@/sections/GetIt'
import { Faq } from '@/sections/Faq'
export { Footer } from '@/sections/Footer'

/** The page under the hero (its own file, loaded right after the first screen). */
export function Sections() {
  // The rest of the page exists only now: jump to a linked section (#faq), or back to where a reload left off.
  useLayoutEffect(() => {
    const id = location.hash.slice(1)
    if (id) {
      document.getElementById(id)?.scrollIntoView({ behavior: 'instant', block: 'start' })
      return
    }
    // Only a reload or Back returns to the old place; a fresh visit starts at the top.
    const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
    if (nav?.type !== 'reload' && nav?.type !== 'back_forward') return
    const saved = Number(sessionStorage.getItem('vd-scroll') || 0)
    if (saved > 0) window.scrollTo(0, saved)
  }, [])
  return (
    <>
      <HowItRuns />
      <SeesScreen />
      <Background />
      <Asks />
      <Voice />
      <Private />
      <Setup />
      <Freefall />
      <Compare />
      <GetIt />
      <Faq />
    </>
  )
}
