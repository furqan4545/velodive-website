/* Website analytics: PostHog (US cloud), organization "VeloDive", project "velodive.com website" (834924).
   Page views and page leaves, every click (autocapture, with rage and dead clicks), heatmaps, scroll depth,
   web vitals, JavaScript errors, web analytics and session replay with every form field masked.
   Only on velodive.com: localhost, previews and copies send nothing.
   The key is PostHog's public project key, made to be embedded in web pages. */
import type { PostHog } from 'posthog-js'

const KEY = 'phc_wmdDqfy7R8VGGgU2W23SJYXViAsamEC3QvoF7A7u4A8P'
const LIVE = typeof location !== 'undefined' && /(^|\.)velodive\.com$/.test(location.hostname)

let ph: PostHog | null = null
const queue: [string, Record<string, unknown> | undefined][] = []

/** Starts PostHog once the page is up (it loads in its own file, so the first screen isn't slowed down). */
export function startAnalytics() {
  if (!LIVE || ph) return
  void import('posthog-js').then(({ default: posthog }) => {
    posthog.init(KEY, {
      api_host: 'https://us.i.posthog.com',
      defaults: '2026-05-30', // PostHog's current defaults: page views on history changes, page leaves
      person_profiles: 'always', // every visitor gets a profile (country, device, first referrer) for the People page
      autocapture: true, // clicks, form submits and rage clicks
      capture_dead_clicks: true, // clicks that change nothing
      enable_heatmaps: true, // where people click, move and scroll, for the heatmap toolbar
      capture_pageview: 'history_change',
      capture_pageleave: true, // with how far down the page people scrolled
      capture_exceptions: true, // JavaScript errors, for Error tracking
      capture_performance: { web_vitals: true }, // load speed as visitors felt it
      disable_session_recording: false,
      session_recording: {
        maskAllInputs: true, // whatever is typed into a field is never recorded
        // The sky and the glass are drawn on canvases: record them, but only twice a second at low quality,
        // so recording doesn't slow the page down for the visitor.
        captureCanvas: { recordCanvas: true, canvasFps: 2, canvasQuality: '0.4' },
      },
      // One address for the page: "/#faq" counts as "/", with the section kept in its own property,
      // so page counts and heatmaps aren't split by in-page links.
      before_send: (event) => {
        const p = event?.properties
        if (!p) return event
        if (typeof p.$current_url === 'string' && p.$current_url.includes('#')) {
          const i = p.$current_url.indexOf('#')
          if (i + 1 < p.$current_url.length) p.section = p.$current_url.slice(i + 1)
          p.$current_url = p.$current_url.slice(0, i)
        }
        if (p.$heatmap_data && typeof p.$heatmap_data === 'object') {
          const merged: Record<string, unknown[]> = {}
          for (const [url, points] of Object.entries(p.$heatmap_data as Record<string, unknown[]>)) {
            const key = url.split('#')[0]
            merged[key] = (merged[key] || []).concat(points)
          }
          p.$heatmap_data = merged
        }
        return event
      },
    })
    ph = posthog
    queue.splice(0).forEach(([name, props]) => posthog.capture(name, props))
  })
}

/** A named event for the things that matter on this page (downloads, demos, the voice, questions). */
export function track(name: string, props?: Record<string, unknown>) {
  if (!LIVE) return
  if (ph) ph.capture(name, props)
  else if (queue.length < 50) queue.push([name, props])
}
