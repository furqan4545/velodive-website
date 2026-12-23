import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Section } from '@/components/Section'
import { Keycap } from '@/components/Keycap'
import { GlassAccordion, GlassAccordionContent, GlassAccordionItem, GlassAccordionTrigger } from '@/components/liquid-glass/glass-accordion'
import { useInView, useReducedMotionPref } from '@/lib/motion'

const USING = 'https://github.com/furqan4545/VeloDive/blob/main/docs/USING.md'

type QA = { value: string; q: string; a: ReactNode }

const LEFT: QA[] = [
  { value: 'free', q: 'Is VeloDive free?', a: 'Yes. It’s open source under the MIT licence, and there is nothing to buy.' },
  {
    value: 'freefall',
    q: 'Is VeloDive better than Freefall?',
    a: (
      <>
        A million leap years ahead. Freefall is basically broken software: in our tests it just doesn’t work, so we can’t even compare.{' '}
        <a className="link" href="#compare">See the side-by-side test</a> or read <a className="link" href="/blog/freefall-vs-velodive">Freefall vs VeloDive</a>.
      </>
    ),
  },
  {
    value: 'skydive',
    q: 'How is it different from OpenAI Skydive?',
    a: (
      <>
        It’s free, it’s open source, and you can run local models in it. The more capable your model, the more capable VeloDive is.{' '}
        <a className="link" href="/blog/velodive-vs-openai-skydive">Read VeloDive vs Skydive</a>.
      </>
    ),
  },
  { value: 'install', q: 'How do I install it?', a: 'Download the disk image, open it and drag VeloDive to Applications. It’s signed and notarized by Apple. The setup window walks you through the rest.' },
  { value: 'voice', q: 'Does it send my voice anywhere?', a: 'No. Speech becomes text on your Mac. Your words, your screen and your files stay there unless you pick an online brain.' },
  { value: 'internet', q: 'Do I need the internet?', a: 'Only to download the models, or if you pick your ChatGPT plan or an API key.' },
  {
    value: 'macs',
    q: 'Which Macs can run it?',
    a: 'Any Mac on macOS 10.15 or later, Intel or Apple silicon. On Intel it shows its replies instead of speaking them, and the AI runs online or in Ollama (macOS 14 or later). Muse Glimmer, the brain on your Mac, needs Apple silicon with 32 GB of memory.',
  },
  {
    value: 'working',
    q: 'Can I keep working while it works?',
    a: 'Yes. It works in the background, so your pointer and keyboard stay yours. Drawing borrows the pointer for a moment and gives it back.',
  },
]

const RIGHT: QA[] = [
  {
    value: 'risky',
    q: 'Will it delete or send things by itself?',
    a: 'Not while Ask Before Risky Actions is on, and it’s on from the start. It asks before sending, deleting, buying, posting or running a Terminal command. No answer in 15 seconds counts as no. When a request uses what one of your files says, it asks even with that setting off.',
  },
  {
    value: 'stop',
    q: 'How do I stop it?',
    a: (
      <>
        Press <Keycap k="Escape" label="esc" /> twice, say “stop”, or press Stop on the bar.
      </>
    ),
  },
  {
    value: 'files',
    q: 'Can it find and read my files?',
    a: 'Yes. Say part of a name, when you made it or what’s written inside. It reads PDF, Word, Excel and scanned pages, and answers questions about them. The list of file names stays on your Mac. If you pick an online brain, the names and text of files it looks at go to that company.',
  },
  {
    value: 'type',
    q: 'Can I type instead of talk?',
    a: (
      <>
        Yes. Press <Keycap k="Control" /> <Keycap k="Alt" /> <Keycap k="k" label="K" /> and type what you want done.
      </>
    ),
  },
  {
    value: 'online',
    q: 'Can I use ChatGPT or Claude?',
    a: 'Yes. Sign in with your ChatGPT plan, or paste an OpenAI, Claude, OpenRouter or DeepSeek key. Models from Ollama, LM Studio and Jan work too.',
  },
  {
    value: 'slow',
    q: 'Why is it slow sometimes?',
    a: 'The brain does the thinking, and on your Mac each step can take 20 to 40 seconds. Simple commands like “open Safari” or “scroll down” run at once with no AI, and so does finding a file by its name. A smaller model is faster.',
  },
]

function Tiles({ items, value, onValueChange }: { items: QA[]; value: string[]; onValueChange: (v: string[]) => void }) {
  return (
    <GlassAccordion variant="tiles" hiddenUntilFound value={value} onValueChange={(v: string[]) => onValueChange(v)}>
      {items.map((it) => (
        <GlassAccordionItem key={it.value} value={it.value}>
          <GlassAccordionTrigger>{it.q}</GlassAccordionTrigger>
          <GlassAccordionContent>{it.a}</GlassAccordionContent>
        </GlassAccordionItem>
      ))}
    </GlassAccordion>
  )
}

export function Faq() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, 0.35)
  const rm = useReducedMotionPref()
  const [left, setLeft] = useState<string[]>([])
  const [right, setRight] = useState<string[]>([])
  const touched = useRef(false)

  // The first answer opens by itself as the questions arrive; after that they are the visitor's.
  useEffect(() => {
    if (touched.current) return
    if (rm) {
      setLeft(['voice'])
      return
    }
    if (!inView) return
    const t = setTimeout(() => {
      if (!touched.current) setLeft(['voice'])
    }, 450)
    return () => clearTimeout(t)
  }, [inView, rm])

  const take = (set: (v: string[]) => void) => (v: string[]) => {
    touched.current = true
    set(v)
  }

  return (
    <Section
      id="faq"
      ground="sky"
      title="Questions"
      lede={
        <span className="text-ink">
          Short answers. The{' '}
          <a className="text-ink underline decoration-[rgb(19_32_58/0.35)] decoration-1 underline-offset-[3px] transition-[text-decoration-color] duration-150 hover:decoration-current" href={USING} target="_blank" rel="noopener">
            Using VeloDive guide
          </a>{' '}
          lists every key, word and safety rule.
        </span>
      }
    >
      <div ref={ref} className="grid items-start gap-3 lg:grid-cols-2 lg:gap-6">
        <Tiles items={LEFT} value={left} onValueChange={take(setLeft)} />
        <Tiles items={RIGHT} value={right} onValueChange={take(setRight)} />
      </div>
    </Section>
  )
}
