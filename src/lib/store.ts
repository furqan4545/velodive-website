import { useSyncExternalStore } from 'react'

/** A tiny observable store: `set` merges, every `use` re-renders on change. */
export function createStore<T extends object>(initial: T) {
  let state = initial
  const subs = new Set<() => void>()
  const get = () => state
  const set = (patch: Partial<T> | ((s: T) => Partial<T>)) => {
    const next = typeof patch === 'function' ? patch(state) : patch
    state = { ...state, ...next }
    subs.forEach((f) => f())
  }
  const subscribe = (f: () => void) => {
    subs.add(f)
    return () => subs.delete(f)
  }
  function use(): T
  function use<S>(pick: (s: T) => S): S
  function use<S>(pick?: (s: T) => S) {
    return useSyncExternalStore(subscribe, () => (pick ? pick(state) : state), () => (pick ? pick(initial) : initial))
  }
  return { get, set, subscribe, use }
}
