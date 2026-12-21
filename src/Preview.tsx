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
import { Footer } from '@/sections/Footer'

/** Development only: /?s=Name renders one section alone (used while building sections in parallel). */
const ALL = { HowItRuns, SeesScreen, Background, Asks, Voice, Private, Setup, Freefall, Compare, GetIt, Faq, Footer }

export function Preview() {
  const names = (new URLSearchParams(location.search).get('s') || '').split(',')
  return (
    <main id="main">
      {names.map((n) => {
        const C = ALL[n as keyof typeof ALL]
        return C ? <C key={n} /> : <p key={n}>No section {n}</p>
      })}
    </main>
  )
}
