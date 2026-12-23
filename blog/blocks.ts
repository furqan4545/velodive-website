/* The blocks a post can use: ::clip, ::art, ::shot, ::download and ```chart. */
import { ART } from './art.ts'

export const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export const DMG = 'https://github.com/furqan4545/VeloDive/releases/latest/download/VeloDive.dmg'
export const REPO = 'https://github.com/furqan4545/VeloDive'

/** Real recordings of the app, cut short. The caption says what was asked and what is not shown. */
export const CLIPS: Record<string, { alt: string; caption: string }> = {
  'clean-folder': {
    alt: 'VeloDive sorts 18 mixed files in a Finder window into six folders: Archives, Audio, Documents, Images, Screenshots and Videos.',
    caption: '“Clean up this folder.” VeloDive sorts 18 files into 6 folders. Real recording, shortened: it took 1 min 37 s with AI running on the Mac and the safety questions switched off.',
  },
  'photos-by-month': {
    alt: 'VeloDive sorts 12 photos in a Finder window into three folders named July, August and September.',
    caption: '“Put these photos into folders by month.” Real recording, shortened: 12 photos took 1 min 39 s with the safety questions switched off. It goes by each photo’s date, not by what is in the picture.',
  },
  'move-pdfs': {
    alt: 'VeloDive moves four PDF files from a folder called Inbox to a folder called Invoices.',
    caption: '“Move the PDF files into the Invoices folder.” Real recording, shortened: four files took 42 s with the safety questions switched off.',
  },
  'asks-back': {
    alt: 'Asked to rename “the report”, VeloDive finds three reports and asks which one. The answer “The April one” is typed, and that file is renamed.',
    caption: 'There are three reports, so VeloDive asks which one instead of guessing. Real recording, shortened.',
  },
  'lease-answer': {
    alt: 'Asked what a lease says about leaving early, VeloDive reads the file and answers with the notice period and the fee.',
    caption: '“What does my lease say about leaving early?” Real recording with a sample lease, shortened: the answer took 40 s.',
  },
  'asks-before-send': {
    alt: 'VeloDive has written an email and stops with a question: Press Send? The buttons are Cancel and Confirm.',
    caption: 'The email is written, and VeloDive stops to ask before it presses Send. No answer in 15 seconds counts as no. Real recording, shortened.',
  },
  'short-commands': {
    alt: 'VeloDive makes a new folder, opens the calculator and switches it to scientific, one spoken command after another.',
    caption: '“Make a new folder.” “Open the calculator.” “Show the scientific calculator.” Real recording at normal speed.',
  },
  'edit-text': {
    alt: 'In a text document, VeloDive selects all the text and then makes it bold.',
    caption: '“Select all.” “Make it bold.” Real recording at normal speed.',
  },
  'draw-apple': {
    alt: 'VeloDive draws a red apple with a stem and a green leaf in an online whiteboard.',
    caption: '“Draw me a red apple on this board.” Real recording, shortened. Drawing is the one job where VeloDive borrows your pointer.',
  },
  'find-invoice': {
    alt: 'Asked to find an invoice and say how much is due, VeloDive finds two matches, asks which one, opens the PDF and answers 45 dollars and 80 cents.',
    caption: '“Find the Supabase invoice and tell me how much is due.” It finds two matches, asks which one, then reads the PDF. Real recording with a sample invoice, shortened.',
  },
}

const SHOTS: Record<string, { alt: string; caption: string; w: number; h: number }> = {
  'onboarding-brain': { alt: 'VeloDive’s setup window, asking which AI to use: one on this Mac, a ChatGPT plan or a key.', caption: 'VeloDive’s setup asks which AI should do the thinking.', w: 1440, h: 1080 },
  'onboarding-permissions': { alt: 'VeloDive’s setup window with the three Mac permissions: Microphone, Accessibility and Screen Recording.', caption: 'The three permissions VeloDive needs, each with its reason.', w: 1440, h: 1080 },
  'settings-ai-model': { alt: 'VeloDive’s AI Model settings.', caption: 'VeloDive’s AI Model settings: on this Mac, or online.', w: 1440, h: 1080 },
  'settings-hands-free': { alt: 'VeloDive’s hands-free settings.', caption: 'Hands-free settings, with “Only listen to my voice”.', w: 1440, h: 1080 },
  'settings-memory-safety': { alt: 'VeloDive’s memory and safety settings, with Ask Before Risky Actions turned on.', caption: 'Ask Before Risky Actions is on from the start.', w: 1440, h: 1080 },
  'settings-voice': { alt: 'VeloDive’s voice settings.', caption: 'VeloDive’s voice settings.', w: 1440, h: 1080 },
}

const PLAY = `<button type="button" class="playpause" data-playpause aria-label="Pause the animation"><svg viewBox="0 0 20 20" aria-hidden="true"><path class="i-pause" d="M7 5v10M13 5v10" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path class="i-play" d="M7 4.6v10.8L15.4 10z" fill="currentColor"/></svg></button>`

export function clip(name: string) {
  const c = CLIPS[name]
  if (!c) throw new Error(`No clip called "${name}"`)
  return `<figure class="media"><div class="frame" data-clip><video muted loop playsinline preload="none" width="1280" height="720" poster="/blog/clips/${name}.webp" aria-label="${esc(c.alt)}"><source src="/blog/clips/${name}.mp4" type="video/mp4"></video>${PLAY}</div><figcaption>${esc(c.caption)}</figcaption></figure>`
}

export function art(name: string) {
  const a = ART[name]
  if (!a) throw new Error(`No drawing called "${name}"`)
  return `<figure class="media"><div class="frame art art-${name}" data-art><div role="img" aria-label="${esc(a.alt)}">${a.html}</div>${PLAY}</div><figcaption>${esc(a.caption)}</figcaption></figure>`
}

export function shot(name: string, size: (file: string) => { w: number; h: number } | null) {
  const s = SHOTS[name]
  if (!s) throw new Error(`No picture called "${name}"`)
  const d = size(`media/${name}.webp`) ?? s
  return `<figure class="media shot"><img src="/media/${name}.webp" width="${d.w}" height="${d.h}" alt="${esc(s.alt)}" loading="lazy" decoding="async"><figcaption>${esc(s.caption)}</figcaption></figure>`
}

export function download() {
  return `<aside class="getit" aria-label="Download VeloDive"><img src="/app-icon-512.webp" width="56" height="56" alt="" loading="lazy"><div><p class="getit-name">VeloDive for Mac</p><p class="getit-sub">Free and open source. macOS 10.15 or later, 15 MB.</p></div><a class="btn" href="${DMG}" data-download="blog card">Download</a></aside>`
}

type Row = { label: string; value: number; display?: string; note?: string; highlight?: boolean }
export function chart(json: string, where: string) {
  let c: { title: string; unit?: string; source?: string; rows: Row[] }
  try {
    c = JSON.parse(json)
  } catch (e) {
    throw new Error(`${where}: the chart is not valid JSON (${e})`)
  }
  const max = Math.max(...c.rows.map((r) => r.value), 0.0001)
  const rows = c.rows
    .map((r) => {
      const share = Math.max(r.value > 0 ? 1.2 : 0, (r.value / max) * 100)
      return `<li${r.highlight ? ' class="hi"' : ''}><span class="c-label">${esc(r.label)}</span><span class="c-value">${esc(r.display ?? `${r.value}${c.unit ? ` ${c.unit}` : ''}`)}</span><span class="c-track" aria-hidden="true"><span style="width:${share.toFixed(1)}%"></span></span>${r.note ? `<span class="c-note">${esc(r.note)}</span>` : ''}</li>`
    })
    .join('')
  return `<figure class="chart"><p class="chart-title">${esc(c.title)}</p><ul>${rows}</ul>${c.source ? `<figcaption>Source: ${esc(c.source.replace(/^Source:\s*/i, ''))}</figcaption>` : ''}</figure>`
}
