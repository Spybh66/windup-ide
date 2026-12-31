// The messages of AdvantageScope's host control (tools/advantagescope/patches/0008-host-control.patch), and which
// simulation views a setting value opens. No browser or vscode imports, so Node tests can load it.

export type ScopeHostMessage =
  | { target: 'advantagescope'; type: 'connect' }
  | { target: 'advantagescope'; type: 'load-layout'; state: object }
  | { target: 'advantagescope'; type: 'default-preferences'; preferences: object }

export function hostMessage(type: 'connect'): ScopeHostMessage
export function hostMessage(type: 'load-layout', body: { state: object }): ScopeHostMessage
export function hostMessage(type: 'default-preferences', body: { preferences: object }): ScopeHostMessage
export function hostMessage(type: ScopeHostMessage['type'], body: object = {}): ScopeHostMessage {
  return { target: 'advantagescope', type, ...body } as ScopeHostMessage
}

/** True for the message AdvantageScope posts to its parent once its hub is up. */
export function isReadyMessage(data: unknown): boolean {
  if (data === null || typeof data !== 'object') return false
  const message = data as { source?: unknown; type?: unknown }
  return message.source === 'advantagescope' && message.type === 'ready'
}

export const SIM_VIEWS = ['simgui', 'advantagescope', 'both'] as const
export type SimView = (typeof SIM_VIEWS)[number]
export const DEFAULT_SIM_VIEW: SimView = 'simgui'

/** The views to open for a `wpilib.simView` value. An unknown value means the default. */
export function simViews(setting: unknown): { simGui: boolean; advantageScope: boolean } {
  const view = SIM_VIEWS.includes(setting as SimView) ? (setting as SimView) : DEFAULT_SIM_VIEW
  return { simGui: view !== 'advantagescope', advantageScope: view !== 'simgui' }
}
