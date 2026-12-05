/**
 * Per-browser preference for the Task cockpit launcher.
 *
 * The shell overlay is also the remote approval surface, so the default is
 * visible; hiding it is a local choice kept in `localStorage` and can be
 * undone from Settings → Reverse proxy at any time. One controller per plugin
 * apply keeps the `storage` listener disposable with the client fiber.
 */
import { useSyncExternalStore } from 'react'

export const COCKPIT_VISIBILITY_STORAGE_KEY = 'dsh-full-remote.cockpit.visible'

const subscribeNothing = () => () => {}
const zero = () => 0

export function createCockpitPreference() {
  // Absent key means visible: an existing install keeps today's behaviour.
  let current = true
  let loaded = false
  let revision = 0
  const listeners = new Set<() => void>()
  const notify = () => {
    revision += 1
    for (const listener of listeners) listener()
  }
  const onStorage = (event: StorageEvent) => {
    if (event.key !== COCKPIT_VISIBILITY_STORAGE_KEY && event.key !== null) return
    loaded = true
    current = event.newValue !== '0'
    notify()
  }
  if (typeof window !== 'undefined') window.addEventListener('storage', onStorage)
  return {
    /** Whether this browser shows the launcher. Storage failures keep the default. */
    getVisible(): boolean {
      if (loaded) return current
      loaded = true
      try {
        current = localStorage.getItem(COCKPIT_VISIBILITY_STORAGE_KEY) !== '0'
      } catch { /* storage unavailable: keep the default */ }
      return current
    },
    getSnapshot: () => revision,
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    },
    setVisible(visible: boolean) {
      loaded = true
      current = visible
      try {
        if (visible) localStorage.removeItem(COCKPIT_VISIBILITY_STORAGE_KEY)
        else localStorage.setItem(COCKPIT_VISIBILITY_STORAGE_KEY, '0')
      } catch { /* retain the in-memory choice when storage is blocked */ }
      notify()
    },
    dispose() {
      if (typeof window !== 'undefined') window.removeEventListener('storage', onStorage)
      listeners.clear()
    },
  }
}

export type CockpitPreference = ReturnType<typeof createCockpitPreference>

export function useCockpitVisible(preference?: CockpitPreference): boolean {
  useSyncExternalStore(preference?.subscribe ?? subscribeNothing, preference?.getSnapshot ?? zero, zero)
  return preference?.getVisible() ?? true
}
