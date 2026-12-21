import { HowItRuns } from '@/sections/HowItRuns'
import { SeesScreen } from '@/sections/SeesScreen'
import { Background } from '@/sections/Background'
import { Asks } from '@/sections/Asks'
import { Voice } from '@/sections/Voice'
import { Private } from '@/sections/Private'
import { Setup } from '@/sections/Setup'
import { Compare } from '@/sections/Compare'
import { GetIt } from '@/sections/GetIt'
import { Faq } from '@/sections/Faq'
export { Footer } from '@/sections/Footer'

/** The page under the hero (its own file, loaded right after the first screen). */
export function Sections() {
  return (
    <>
      <HowItRuns />
      <SeesScreen />
      <Background />
      <Asks />
      <Voice />
      <Private />
      <Setup />
      <Compare />
      <GetIt />
      <Faq />
    </>
  )
}
