/**
 * Browser half of the pinned in-app directory flow for DSH 0.3.0+.
 *
 * When the Host plugin disables `directory-picker` (`directory-picker-auto`),
 * it advertises `BROWSE_PICKER_GLOBAL` via `webserver/index-inject`. This helper
 * registers the unified `directory.browser` Factory forwarding to
 * `ui-directory-picker-browse`'s `directory.browser.web` Factory, and fills the
 * three workspace `directoryFlow` slots.
 */
import type { ReactNode } from 'react'
import type { Context } from '@deepseek-ai/cordis'
import type {
  FactoryComponentPropsOf,
  PropsRenderFactories,
  PropsRuntime,
} from '@deepseek-ai/dsh-client-ui-slots/client'
import type { DirectoryFlowOwnerProps } from '@deepseek-ai/dsh-client-ui-workspace/client'
import type {} from '@deepseek-ai/dsh-client-ui-directory-picker-browse/client'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
import { BROWSE_PICKER_GLOBAL } from '../directory-picker.ts'

declare module '@deepseek-ai/dsh-client-ui-slots/client' {
  interface SlotFactoryMap {
    'directory.browser': {
      scope: 'root'
      props: DirectoryFlowOwnerProps
    }
  }
}

function BrowseDirectoryFlow({
  renderFactorySlot, open, busy, onPicked, onCancel, onError,
}: FactoryComponentPropsOf<'directory.browser'>): ReactNode {
  return renderFactorySlot<'directory.browser.web'>(
    'directory.browser.web',
    { open, busy, onPicked, onCancel, onError },
    { fallback: null },
  )
}

type DirectoryFlowOutletProps =
  PropsRuntime<'sidebar.workspaces.directoryFlow'> & PropsRenderFactories

function BrowseDirectoryFlowOutlet({
  open, busy, onPicked, onCancel, onError, renderFactorySlot,
}: DirectoryFlowOutletProps): ReactNode {
  return renderFactorySlot(
    'directory.browser',
    { open, busy, onPicked, onCancel, onError },
    { fallback: null },
  )
}

export function registerBrowseDirectoryFlow(ctx: Context): void {
  const active = (globalThis as Record<string, unknown>)[BROWSE_PICKER_GLOBAL] === 1
  if (!active) return
  ctx.slots.registerFactory({ name: 'directory.browser', scope: 'root' }, BrowseDirectoryFlow)
  ctx.slots.inject('conversation.hero.workspace.directoryFlow', () =>
    ctx.slots.register({ name: 'conversation.hero.workspace.directoryFlow' }, BrowseDirectoryFlowOutlet))
  ctx.slots.inject('sidebar.workspaces.directoryFlow', () =>
    ctx.slots.register({ name: 'sidebar.workspaces.directoryFlow' }, BrowseDirectoryFlowOutlet))
  ctx.slots.inject('workspace.picker.directoryFlow', () =>
    ctx.slots.register({ name: 'workspace.picker.directoryFlow' }, BrowseDirectoryFlowOutlet))
}
