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
    super(KEY, 'AdvantageScope')
    this.frame.src = SCOPE_URL
  }
}

function post(target: Window, message: ScopeHostMessage): void {
  target.postMessage(message, window.location.origin)
}

/** Opens the AdvantageScope tab for a simulation that is about to start, and connects it to the robot. */
export async function showAdvantageScope(): Promise<void> {
  const input = await openFrame(KEY, () => new ScopeInput())
  const target = input.frame.contentWindow
  if (!target) return
  const firstRun = () => post(target, hostMessage('default-preferences', { preferences: FIRST_RUN_PREFERENCES }))
  if (ready.has(target)) {
    firstRun()
    // A page that is already up connects again, which also starts a fresh log for the new run
    post(target, hostMessage('connect'))
    return
  }
  // A page that is still loading connects by itself once it is up
  const waiting = whenReady.get(target) ?? []
  whenReady.set(target, waiting)
  waiting.push(firstRun)
}
