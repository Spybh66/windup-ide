// Driver Station state and keyboard driving, as bridge messages (docs/internals/bridge-protocol.md).
// No browser or vscode imports, so Node tests can load it.

export interface DsMessage {
  type: string
  device: string
  data: Record<string, unknown>
}

export type RobotMode = 'autonomous' | 'teleoperated' | 'test'

// `>robotMode` values of the bridge protocol
const MODE_NUMBER: Record<RobotMode, number> = { autonomous: 1, teleoperated: 2, test: 3 }

export interface DsState {
  mode: RobotMode
  enabled: boolean
  estopped: boolean
}

export const DISABLED: DsState = { mode: 'teleoperated', enabled: false, estopped: false }

/** What the Driver Station does with a request, as the real one: an e-stop holds until the robot program restarts. */
export function reduce(state: DsState, action: { type: 'enable'; mode: RobotMode } | { type: 'disable' } | { type: 'estop' } | { type: 'reset' }): DsState {
  switch (action.type) {
    case 'enable':
      return state.estopped ? state : { mode: action.mode, enabled: true, estopped: false }
    case 'disable':
      return { ...state, enabled: false }
    case 'estop':
      return { ...state, enabled: false, estopped: true }
    case 'reset':
      return DISABLED
  }
}

/** Where the driver stands: the robot code reads its alliance and position from this. */
export const STATIONS = ['red1', 'red2', 'red3', 'blue1', 'blue2', 'blue3'] as const
export type Station = (typeof STATIONS)[number]

/**
 * The DriverStation message for a state. `>ds` attaches the Driver Station, without it the robot stays disabled.
 * The station is sent only when given, so the robot program's own default stands until the user picks one.
 */
export function dsMessage(state: DsState, station?: Station): DsMessage {
  return {
    type: 'DriverStation',
    device: '',
    data: {
      '>ds': true,
      '>robotMode': MODE_NUMBER[state.mode],
      '>enabled': state.enabled,
      '>estop': state.estopped,
      ...(station ? { '>station': station } : {}),
      '>new_data': true
    }
  }
}

/** Time since enabling as the panel shows it: 7 is 0:07, 75 is 1:15. */
export function formatElapsed(seconds: number): string {
  const whole = Math.max(0, Math.floor(seconds))
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`
}

/** How long each part of a practice match lasts, in seconds. */
export interface PracticeTimes {
  autonomous: number
  /** The pause between autonomous and teleop, with the robot disabled. */
  gap: number
  teleop: number
}

// The lengths the real Driver Station's practice mode starts with. A season's game may use others.
export const PRACTICE_TIMES: PracticeTimes = { autonomous: 15, gap: 1, teleop: 135 }

export interface PracticePhase {
  name: 'autonomous' | 'gap' | 'teleop' | 'done'
  mode: RobotMode
  enabled: boolean
  /** Seconds left in this part, which is also the match time the robot is told. */
  remaining: number
}

/** Where a practice match stands a number of seconds after it began. */
export function practicePhase(elapsed: number, times: PracticeTimes = PRACTICE_TIMES): PracticePhase {
  const t = Math.max(0, elapsed)
  if (t < times.autonomous) return { name: 'autonomous', mode: 'autonomous', enabled: true, remaining: times.autonomous - t }
  if (t < times.autonomous + times.gap) return { name: 'gap', mode: 'teleoperated', enabled: false, remaining: times.autonomous + times.gap - t }
  const end = times.autonomous + times.gap + times.teleop
  if (t < end) return { name: 'teleop', mode: 'teleoperated', enabled: true, remaining: end - t }
  return { name: 'done', mode: 'teleoperated', enabled: false, remaining: 0 }
}

/** A length a person typed, held to whole seconds from 0 to 600. Anything else gives the fallback. */
export function practiceSeconds(text: string, fallback: number): number {
  const value = Number(text)
  return text.trim() !== '' && Number.isFinite(value) ? Math.min(600, Math.max(0, Math.round(value))) : fallback
}

/** One line for the status bar. */
export function describe(state: DsState): string {
  if (state.estopped) return 'E-Stopped'
  if (!state.enabled) return 'Disabled'
  return { autonomous: 'Autonomous', teleoperated: 'Teleop', test: 'Test' }[state.mode]
}

// A gamepad in the layout WPILib 2027's Gamepad class reads: axes left X, left Y, right X, right Y, left trigger,
// right trigger. Stick Y is negative when pushed forward.
const AXIS_KEYS: Array<{ axis: number; negative: string; positive: string }> = [
  { axis: 0, negative: 'KeyA', positive: 'KeyD' },
  { axis: 1, negative: 'KeyW', positive: 'KeyS' },
  { axis: 2, negative: 'ArrowLeft', positive: 'ArrowRight' },
  { axis: 3, negative: 'ArrowUp', positive: 'ArrowDown' }
]
const TRIGGER_KEYS: Array<{ axis: number; key: string }> = [
  { axis: 4, key: 'KeyQ' },
  { axis: 5, key: 'KeyE' }
]
// Gamepad's button numbers: the face buttons down (A), right (B), left (X), up (Y), then the bumpers
const BUTTON_KEYS: Array<{ button: number; key: string }> = [
  { button: 0, key: 'KeyJ' },
  { button: 1, key: 'KeyK' },
  { button: 2, key: 'KeyU' },
  { button: 3, key: 'KeyI' },
  { button: 9, key: 'KeyO' },
  { button: 10, key: 'KeyP' }
]
const BUTTON_COUNT = 11

const DRIVE_KEYS = new Set([...AXIS_KEYS.flatMap((k) => [k.negative, k.positive]), ...TRIGGER_KEYS.map((k) => k.key), ...BUTTON_KEYS.map((k) => k.key)])

/** True for a key (KeyboardEvent.code) the keyboard joystick reads. */
export function isDriveKey(code: string): boolean {
  return DRIVE_KEYS.has(code)
}

/** A joystick driven by held keys: WASD is the left stick, the arrows the right stick. */
export class KeyboardJoystick {
  private readonly held = new Set<string>()

  /** Records a key going down or up. Returns true when the joystick changed. */
  set(code: string, down: boolean): boolean {
    if (!isDriveKey(code) || this.held.has(code) === down) return false
    if (down) this.held.add(code)
    else this.held.delete(code)
    return true
  }

  /** Releases every key, for when the window loses focus. Returns true when the joystick changed. */
  clear(): boolean {
    const changed = this.held.size > 0
    this.held.clear()
    return changed
  }

  message(device = 0): DsMessage {
    const axes = [0, 0, 0, 0, 0, 0]
    for (const { axis, negative, positive } of AXIS_KEYS) axes[axis] = (this.held.has(positive) ? 1 : 0) - (this.held.has(negative) ? 1 : 0)
    for (const { axis, key } of TRIGGER_KEYS) axes[axis] = this.held.has(key) ? 1 : 0
    const buttons = new Array<boolean>(BUTTON_COUNT).fill(false)
    for (const { button, key } of BUTTON_KEYS) buttons[button] = this.held.has(key)
    return {
      type: 'Joystick',
      device: String(device),
      data: { '>axes': axes, '>buttons': buttons, '>povs': [0] }
    }
  }
}

/** What the browser's Gamepad API reports for one controller. */
export interface BrowserGamepad {
  id?: string
  mapping?: string
  axes: readonly number[]
  buttons: ReadonlyArray<{ pressed: boolean; value: number }>
}

// For each of WPILib's button numbers 0 to 14, the button the browser's "standard" layout gives it: the four face
// buttons, back, guide, start, the two stick presses, the two bumpers, then the D-pad up, down, left and right.
const STANDARD_BUTTONS = [0, 1, 2, 3, 8, 16, 9, 10, 11, 4, 5, 12, 13, 14, 15]
const clampAxis = (value: number | undefined) => Math.round(Math.max(-1, Math.min(1, value ?? 0)) * 100) / 100

/**
 * A real controller as a joystick message. The browser reports the triggers as buttons 6 and 7 with a value from
 * 0 to 1, and WPILib reads them as axes 4 and 5. Axes are rounded to two places so a resting stick sends nothing new.
 */
export function gamepadMessage(pad: BrowserGamepad, device = 0): DsMessage {
  return {
    type: 'Joystick',
    device: String(device),
    data: {
      '>axes': [clampAxis(pad.axes[0]), clampAxis(pad.axes[1]), clampAxis(pad.axes[2]), clampAxis(pad.axes[3]), clampAxis(pad.buttons[6]?.value), clampAxis(pad.buttons[7]?.value)],
      '>buttons': STANDARD_BUTTONS.map((index) => pad.buttons[index]?.pressed ?? false),
      '>povs': [0]
    }
  }
}

/** True when two joystick messages would look the same to the robot. */
export function sameJoystick(a: DsMessage | undefined, b: DsMessage): boolean {
  return a !== undefined && a.device === b.device && JSON.stringify(a.data) === JSON.stringify(b.data)
}

/**
 * The real Driver Station's keys: Enter disables, Space e-stops, and `[` `]` `\` held together enable.
 * Feed it every key event. It returns the action a key press asks for, if any.
 */
export class DsKeys {
  private readonly held = new Set<string>()

  set(code: string, down: boolean): 'enable' | 'disable' | 'estop' | undefined {
    if (!down) {
      this.held.delete(code)
      return undefined
    }
    if (this.held.has(code)) return undefined
    this.held.add(code)
    if (code === 'Enter' || code === 'NumpadEnter') return 'disable'
    if (code === 'Space') return 'estop'
    if (['BracketLeft', 'BracketRight', 'Backslash'].every((key) => this.held.has(key))) return 'enable'
    return undefined
  }

  clear(): void {
    this.held.clear()
  }
}

export interface TunableNumber {
  /** The NetworkTables topic. */
  topic: string
  /** The name the robot program gave it. */
  label: string
  value: number
}

// A robot program publishes the numbers it lets a person change while it runs under /Tunables
const TUNABLES = '/Tunables/'

/** The numbers a running robot program offers for tuning, sorted by name. */
export function tunableNumbers(topics: Array<{ name: string; type: string; value?: unknown }>): TunableNumber[] {
  return topics
    .filter((topic) => topic.name.startsWith(TUNABLES) && topic.type === 'double' && typeof topic.value === 'number')
    .map((topic) => ({ topic: topic.name, label: topic.name.slice(TUNABLES.length).replace(/^Tuning\//, ''), value: topic.value as number }))
    .sort((a, b) => a.label.localeCompare(b.label))
}
