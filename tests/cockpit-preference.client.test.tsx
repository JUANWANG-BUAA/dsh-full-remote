/**
 * Launcher preference: stored value, blocked storage, cross-tab sync, and the
 * settings card driving the same controller the overlay reads.
 */
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import type { ComponentProps } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  COCKPIT_VISIBILITY_STORAGE_KEY,
  createCockpitPreference,
  type CockpitPreference,
} from '../src/client/cockpit-preference.ts'
import { RemoteCockpit } from '../src/client/RemoteCockpit.tsx'
import { RemoteSection } from '../src/client/RemoteSection.tsx'
import { en, translatorFor } from '../src/client/i18n.ts'
import type { ProxyApi, ProxyStatus } from '../src/client/types.ts'

const t = translatorFor(en)
const open: CockpitPreference[] = []

function preference() {
  const controller = createCockpitPreference()
  open.push(controller)
  return controller
}

/** Minimal Storage stand-in so the test does not depend on the jsdom global. */
function memoryStorage(initial: Record<string, string> = {}) {
  const values = new Map(Object.entries(initial))
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, value) },
    removeItem: (key: string) => { values.delete(key) },
    clear: () => { values.clear() },
    key: (index: number) => [...values.keys()][index] ?? null,
    get length() { return values.size },
  } as Storage
}

const stopped: ProxyStatus = {
  enabled: false,
  running: false,
  target: 'http://127.0.0.1:3081',
  backend: 'http://127.0.0.1:3080',
  listen: { host: '127.0.0.1', port: 3081 },
}

function api(): ProxyApi {
  return {
    status: vi.fn().mockResolvedValue(stopped),
    start: vi.fn().mockResolvedValue({ ...stopped, enabled: true, running: true }),
    stop: vi.fn().mockResolvedValue(stopped),
    token: vi.fn().mockResolvedValue('secret-token'),
    rotateToken: vi.fn().mockResolvedValue({ ...stopped, accessToken: 'next-token' }),
    setListen: vi.fn().mockResolvedValue(stopped),
    sessions: vi.fn().mockResolvedValue([]),
    approveSession: vi.fn().mockResolvedValue({ ok: true }),
    revokeSession: vi.fn().mockResolvedValue({ ok: true }),
    renameSession: vi.fn().mockResolvedValue({ ok: true }),
    selfCheck: vi.fn().mockResolvedValue({ running: false }),
    invite: vi.fn().mockResolvedValue({ inviteUrl: 'http://127.0.0.1:3081/invite', qrSvg: '<svg/>' }),
    audit: vi.fn().mockResolvedValue({ enabled: true, events: [] }),
    exportAudit: vi.fn().mockResolvedValue(new Blob(['[]'], { type: 'application/json' })),
    startTunnel: vi.fn().mockResolvedValue({ ...stopped }),
    stopTunnel: vi.fn().mockResolvedValue({ ...stopped }),
  }
}

function sectionProps(service: ProxyApi, cockpit: CockpitPreference): ComponentProps<typeof RemoteSection> {
  return {
    api: service,
    t,
    cockpit,
    close: vi.fn(),
    useSessions: vi.fn(),
    useWorkspaces: vi.fn(),
  } as unknown as ComponentProps<typeof RemoteSection>
}

function renderCockpit(cockpit: CockpitPreference) {
  return render(
    <RemoteCockpit state={{ items: [] }} cockpit={cockpit} t={t} openSession={() => {}} renderItem={() => null} />,
  )
}

afterEach(() => {
  cleanup()
  for (const controller of open.splice(0)) controller.dispose()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe('task cockpit launcher preference', () => {
  it('defaults to visible and only the stored "0" hides it', () => {
    vi.stubGlobal('localStorage', memoryStorage())
    expect(preference().getVisible()).toBe(true)

    vi.stubGlobal('localStorage', memoryStorage({ [COCKPIT_VISIBILITY_STORAGE_KEY]: '1' }))
    expect(preference().getVisible()).toBe(true)

    vi.stubGlobal('localStorage', memoryStorage({ [COCKPIT_VISIBILITY_STORAGE_KEY]: '0' }))
    expect(preference().getVisible()).toBe(false)
  })

  it('persists the choice and removes the key when shown again', () => {
    const storage = memoryStorage()
    vi.stubGlobal('localStorage', storage)
    const cockpit = preference()
    const seen = vi.fn()
    cockpit.subscribe(seen)

    cockpit.setVisible(false)
    expect(storage.getItem(COCKPIT_VISIBILITY_STORAGE_KEY)).toBe('0')
    expect(cockpit.getVisible()).toBe(false)
    expect(seen).toHaveBeenCalledTimes(1)

    cockpit.setVisible(true)
    expect(storage.getItem(COCKPIT_VISIBILITY_STORAGE_KEY)).toBeNull()
    expect(cockpit.getVisible()).toBe(true)
    expect(seen).toHaveBeenCalledTimes(2)
  })

  it('keeps working when storage is blocked', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => { throw new Error('blocked') },
      setItem: () => { throw new Error('blocked') },
      removeItem: () => { throw new Error('blocked') },
    })
    const cockpit = preference()
    expect(cockpit.getVisible()).toBe(true)
    expect(() => { cockpit.setVisible(false) }).not.toThrow()
    expect(cockpit.getVisible()).toBe(false)
  })

  it('clears a stored hide when shown before the first read', () => {
    const storage = memoryStorage({ [COCKPIT_VISIBILITY_STORAGE_KEY]: '0' })
    vi.stubGlobal('localStorage', storage)
    const cockpit = preference()

    cockpit.setVisible(true)
    expect(storage.getItem(COCKPIT_VISIBILITY_STORAGE_KEY)).toBeNull()
    expect(cockpit.getVisible()).toBe(true)
  })

  it('stops following other tabs once disposed', () => {
    vi.stubGlobal('localStorage', memoryStorage())
    const cockpit = preference()
    const seen = vi.fn()
    cockpit.subscribe(seen)
    cockpit.dispose()

    act(() => {
      window.dispatchEvent(new StorageEvent('storage', { key: COCKPIT_VISIBILITY_STORAGE_KEY, newValue: '0' }))
    })
    expect(cockpit.getVisible()).toBe(true)
    expect(seen).not.toHaveBeenCalled()
  })

  it('follows another tab and ignores unrelated keys', () => {
    vi.stubGlobal('localStorage', memoryStorage())
    const cockpit = preference()
    const seen = vi.fn()
    cockpit.subscribe(seen)

    act(() => {
      window.dispatchEvent(new StorageEvent('storage', { key: 'something-else', newValue: '0' }))
    })
    expect(cockpit.getVisible()).toBe(true)
    expect(seen).not.toHaveBeenCalled()

    act(() => {
      window.dispatchEvent(new StorageEvent('storage', { key: COCKPIT_VISIBILITY_STORAGE_KEY, newValue: '0' }))
    })
    expect(cockpit.getVisible()).toBe(false)
    expect(seen).toHaveBeenCalledTimes(1)
  })

  it('hides the overlay when hidden and restores it when shown', () => {
    vi.stubGlobal('localStorage', memoryStorage())
    const cockpit = preference()
    const view = renderCockpit(cockpit)
    expect(view.getByRole('button', { name: /Task cockpit/ })).toBeTruthy()

    act(() => { cockpit.setVisible(false) })
    expect(view.queryByRole('button', { name: /Task cockpit/ })).toBeNull()

    act(() => { cockpit.setVisible(true) })
    expect(view.getByRole('button', { name: /Task cockpit/ })).toBeTruthy()
  })

  it('drives the same controller from the settings card', async () => {
    vi.stubGlobal('localStorage', memoryStorage())
    vi.useFakeTimers()
    const cockpit = preference()
    const view = render(<RemoteSection {...sectionProps(api(), cockpit)} />)
    await act(async () => { await vi.advanceTimersByTimeAsync(0) })

    const box = view.getByRole('checkbox', { name: en['cockpit.visibility.toggle'] })
    expect((box as HTMLInputElement).checked).toBe(true)
    act(() => { fireEvent.click(box) })
    expect(cockpit.getVisible()).toBe(false)
    expect((box as HTMLInputElement).checked).toBe(false)

    act(() => { fireEvent.click(box) })
    expect(cockpit.getVisible()).toBe(true)
    view.unmount()
  })
})
