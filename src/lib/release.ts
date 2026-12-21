import { useEffect } from 'react'
import { createStore } from './store'

/** Always the newest release's signed, notarized disk image: never needs changing when a version ships. */
export const DMG = 'https://github.com/furqan4545/VeloDive/releases/latest/download/VeloDive.dmg'
export const RELEASES = 'https://github.com/furqan4545/VeloDive/releases/latest'

// What the site shows before GitHub answers (or if it can't): the release that was live when the site was built.
export const release = createStore({ version: '1.0.2', sizeMB: 63, notes: 'https://github.com/furqan4545/VeloDive/releases/tag/v1.0.2' })

let asked = false

/** Reads the newest version and the DMG's size. GitHub's release feed (appcast.json) can't be read from another
 *  site in a browser, so this asks GitHub's public release API for the same release. */
export function useRelease() {
  useEffect(() => {
    if (asked) return
    asked = true
    fetch('https://api.github.com/repos/furqan4545/VeloDive/releases/latest', { headers: { Accept: 'application/vnd.github+json' } })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d: { tag_name?: string; html_url?: string; assets?: { name: string; size: number }[] }) => {
        const dmg = d.assets?.find((a) => a.name === 'VeloDive.dmg')
        release.set({
          version: (d.tag_name || '').replace(/^v/, '') || release.get().version,
          sizeMB: dmg ? Math.round(dmg.size / 1e6) : release.get().sizeMB,
          notes: d.html_url || release.get().notes,
        })
      })
      .catch(() => {})
  }, [])
  return release.use()
}
