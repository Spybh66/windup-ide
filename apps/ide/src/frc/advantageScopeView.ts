import { openFrame, FrameInput } from './toolView'
import { hostMessage, isReadyMessage, type ScopeHostMessage } from './advantageScopeHost'

// AdvantageScope Lite as a view of the running simulation. The page is the one WPILib: Start Tool opens, so both
// share a tab. Patch 0008 of tools/advantagescope lets this window drive it with postMessage.
const SCOPE_URL = new URL(`${import.meta.env.BASE_URL}runtime/tools/advantagescope/index.html`, window.location.href).href
const KEY = `tool:${SCOPE_URL}`

// WPILib 2027 measures the field from its centre. AdvantageScope's automatic choice draws the 2026 field from the
// blue wall, which puts the robot off the field. Applies only until the user saves preferences of their own.
const FIRST_RUN_PREFERENCES = { coordinateSystem: 'center-red' }

const ready = new WeakSet<Window>()
const whenReady = new Map<Window, Array<() => void>>()

window.addEventListener('message', (event) => {
  if (event.origin !== window.location.origin || !event.source || !isReadyMessage(event.data)) return
  const source = event.source as Window
  ready.add(source)
  for (const resolve of whenReady.get(source) ?? []) resolve()
  whenReady.delete(source)
})

class ScopeInput extends FrameInput {
  constructor() {
    // AdvantageScope Lite shows only "Not enough space" below this size
    super(KEY, 'AdvantageScope', { width: 800, height: 400 })
    this.frame.src = SCOPE_URL
  }
}

function post(target: Window, message: ScopeHostMessage): void {
  target.postMessage(message, window.location.origin)
}

const firstRun = (target: Window) => post(target, hostMessage('default-preferences', { preferences: FIRST_RUN_PREFERENCES }))

function onceReady(target: Window, run: () => void): void {
  if (ready.has(target)) return run()
  whenReady.set(target, [...(whenReady.get(target) ?? []), run])
}

/** Opens the AdvantageScope tab for a simulation that is about to start, and connects it to the robot. */
export async function showAdvantageScope(): Promise<void> {
  const input = await openFrame(KEY, () => new ScopeInput())
  const target = input.frame.contentWindow
  if (!target) return
  // A page that is already up connects again, which also starts a fresh log for the new run. One that is still
  // loading connects by itself once it is up.
  if (ready.has(target)) post(target, hostMessage('connect'))
  onceReady(target, () => firstRun(target))
}

/** Opens the AdvantageScope tab beside the editor in use and replaces its tabs with a layout. */
export async function showAdvantageScopeLayout(layout: object): Promise<void> {
  const target = (await openFrame(KEY, () => new ScopeInput(), true)).frame.contentWindow
  if (!target) return
  onceReady(target, () => {
    firstRun(target)
    post(target, hostMessage('load-layout', { state: layout }))
  })
}

/** Resolves once the AdvantageScope page in a frame has said it is up. */
function untilReady(target: Window): Promise<void> {
  if (ready.has(target)) return Promise.resolve()
  return new Promise((resolve) => {
    const waiting = whenReady.get(target) ?? []
    whenReady.set(target, waiting)
    waiting.push(resolve)
  })
}

/**
 * Opens a log file from the project in the AdvantageScope tab. AdvantageScope reads local logs that are dropped on
 * it (patch 0006), so the file is handed over as a drop, with no download and no file picker.
 */
export async function openLogInAdvantageScope(name: string, bytes: Uint8Array): Promise<void> {
  const input = await openFrame(KEY, () => new ScopeInput())
  const target = input.frame.contentWindow
  if (!target) throw new Error('AdvantageScope did not open')
  await untilReady(target)
  const hub = target.document.querySelector('iframe')?.contentWindow as (Window & typeof globalThis) | null | undefined
  if (!hub) throw new Error('AdvantageScope is not ready for a log')
  // Built with the frame's own classes, as its drop handler expects
  const transfer = new hub.DataTransfer()
  transfer.items.add(new hub.File([bytes as BlobPart], name))
  hub.document.dispatchEvent(new hub.DragEvent('drop', { dataTransfer: transfer, bubbles: true, cancelable: true }))
}
