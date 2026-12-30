import type * as vscode from 'vscode'
import { registerCustomView, ViewContainerLocation } from '@codingame/monaco-vscode-workbench-service-override/common'
import { SIM_HOST_GLOBAL, type SimHost } from '@frc-dev-wasm/runtime'
import { plainText } from '../plainText'
import { DISABLED, DsKeys, KeyboardJoystick, describe, dsMessage, PRACTICE_TIMES, gamepadMessage, isDriveKey, practicePhase, reduce, sameJoystick, tunableNumbers, type PracticePhase, type PracticeTimes, type DsMessage, type DsState, type RobotMode, type Station } from './core'
import { renderDsPanel } from './panel'

// A small Driver Station for the running simulation: a panel and commands for enable, disable, e-stop, the
// alliance station and keyboard driving, without the Simulation GUI. It talks to the robot program through the sim host, as the Simulation GUI does.

const CATEGORY = 'WPILib'
// The in-page NetworkTables server, which carries a value a person sets to the robot program
const ntServer = () =>
  (window as unknown as { frcDevWasmNt4?: { getTopics(): Array<{ name: string; type: string; value?: unknown }>; publish(name: string, type: string, value: number): void } }).frcDevWasmNt4
const VIEW_ID = 'wpilib.ds.view'

export const DS_COMMANDS = [
  { command: 'wpilib.ds.show', title: 'Driver Station', category: CATEGORY },
  { command: 'wpilib.ds.enableTeleop', title: 'Driver Station: Enable Teleop', category: CATEGORY },
  { command: 'wpilib.ds.enableAutonomous', title: 'Driver Station: Enable Autonomous', category: CATEGORY },
  { command: 'wpilib.ds.enableTest', title: 'Driver Station: Enable Test', category: CATEGORY },
  { command: 'wpilib.ds.disable', title: 'Driver Station: Disable', category: CATEGORY },
  { command: 'wpilib.ds.estop', title: 'Driver Station: Emergency Stop', category: CATEGORY },
  { command: 'wpilib.ds.practice', title: 'Driver Station: Start a Practice Match', category: CATEGORY },
  { command: 'wpilib.ds.toggleKeyboard', title: 'Driver Station: Toggle Keyboard Driving', category: CATEGORY }
]

const KEYBOARD_HELP =
  'Keyboard driving: W A S D is the left stick, the arrow keys the right stick, Q and E the triggers, J K U I the A B X Y buttons. Enter disables, Space e-stops, and [ ] \\ held together enable. Keys typed into an editor or a text box are left alone.'

function isEditable(target: EventTarget | null): boolean {
  const element = target as { tagName?: string; isContentEditable?: boolean } | null
  return !!element && (element.isContentEditable === true || element.tagName === 'INPUT' || element.tagName === 'TEXTAREA' || element.tagName === 'SELECT')
}

// Tool pages (AdvantageScope, the Simulation GUI) are same-origin frames that keep the keyboard focus
function sameOriginWindows(root: Window): Window[] {
  const found = [root]
  for (let i = 0; i < root.frames.length; i++) {
    try {
      const frame = root.frames[i]
      void frame.document
      found.push(...sameOriginWindows(frame))
    } catch {
      // A frame of another origin
    }
  }
  return found
}

export function registerDriverStation(api: typeof vscode): void {
  const host = (window as unknown as Record<string, SimHost | undefined>)[SIM_HOST_GLOBAL]
  if (!host) return

  let state: DsState = DISABLED
  let lastMode: RobotMode = 'teleoperated'
  let keyboard = false
  let station: Station | undefined
  let enabledAt: number | undefined
  const listeners = new Set<() => void>()
  const joystick = new KeyboardJoystick()
  const keys = new DsKeys()

  const item = api.window.createStatusBarItem(api.StatusBarAlignment.Left, 99)
  item.command = 'wpilib.ds.show'
  const render = () => {
    item.text = `$(${state.enabled ? 'play' : 'debug-stop'}) ${describe(state)}${keyboard ? ' $(keyboard)' : ''}${controller ? ' $(game)' : ''}`
    item.tooltip = keyboard ? KEYBOARD_HELP : 'Driver Station'
    item.backgroundColor = state.estopped ? new api.ThemeColor('statusBarItem.errorBackground') : state.enabled ? new api.ThemeColor('statusBarItem.warningBackground') : undefined
    if (host.status() === 'stopped') item.hide()
    else item.show()
    for (const listener of listeners) listener()
  }

  // A practice match: autonomous, a short pause, then teleop, as at an event. Anything the driver does to the
  // robot's state by hand ends it.
  let practiceTimes: PracticeTimes = { ...PRACTICE_TIMES }
  let practice: { startedAt: number; timer: number; phase: PracticePhase } | undefined
  const sendMatchTime = (seconds: number) => host.send({ type: 'DriverStation', device: '', data: { '>match_time': seconds, '>new_data': true } })
  const endPractice = () => {
    if (!practice) return
    window.clearInterval(practice.timer)
    practice = undefined
    if (host.status() === 'running') sendMatchTime(-1)
  }
  const stepPractice = () => {
    if (!practice) return
    const phase = practicePhase((performance.now() - practice.startedAt) / 1000, practiceTimes)
    const changed = phase.name !== practice.phase.name
    const second = Math.ceil(phase.remaining) !== Math.ceil(practice.phase.remaining)
    practice.phase = phase
    if (changed) apply(phase.enabled ? { type: 'enable', mode: phase.mode } : { type: 'disable' }, true)
    if (changed || second) sendMatchTime(Math.ceil(phase.remaining))
    if (phase.name === 'done') endPractice()
    if (changed || second) render()
  }
  const startPractice = () => {
    if (host.status() !== 'running') return void api.window.showInformationMessage('Start a simulation first: the Driver Station controls a running robot program.')
    if (state.estopped) return
    endPractice()
    const phase = practicePhase(0, practiceTimes)
    practice = { startedAt: performance.now(), timer: window.setInterval(stepPractice, 100), phase }
    apply({ type: 'enable', mode: phase.mode }, true)
    sendMatchTime(Math.ceil(phase.remaining))
    render()
  }

  const apply = (action: Parameters<typeof reduce>[1], fromPractice = false) => {
    if (!fromPractice) endPractice()
    if (host.status() === 'stopped') {
      void api.window.showInformationMessage('Start a simulation first: the Driver Station controls a running robot program.')
      return
    }
    const was = state.enabled
    state = reduce(state, action)
    if (state.enabled) lastMode = state.mode
    if (state.enabled !== was) enabledAt = state.enabled ? performance.now() : undefined
    host.send(dsMessage(state, station))
    render()
  }
  const sendJoystick = () => {
    host.send(joystick.message())
    host.send({ type: 'DriverStation', device: '', data: { '>new_data': true } })
  }

  const onKey = (down: boolean) => (event: KeyboardEvent) => {
    if (!keyboard || host.status() !== 'running' || isEditable(event.target) || event.ctrlKey || event.metaKey || event.altKey) return
    const action = keys.set(event.code, down)
    if (action) {
      apply(action === 'enable' ? { type: 'enable', mode: lastMode } : { type: action })
      event.preventDefault()
      return
    }
    if (!isDriveKey(event.code)) return
    if (joystick.set(event.code, down)) sendJoystick()
    event.preventDefault()
    event.stopPropagation()
  }
  const keyDown = onKey(true)
  const keyUp = onKey(false)
  const release = () => {
    keys.clear()
    if (joystick.clear() && host.status() === 'running') sendJoystick()
  }
  const listening = new WeakSet<Window>()
  const listen = () => {
    for (const target of sameOriginWindows(window)) {
      if (listening.has(target)) continue
      listening.add(target)
      target.addEventListener('keydown', keyDown, true)
      target.addEventListener('keyup', keyUp, true)
      target.addEventListener('blur', release)
    }
  }
  let scan: number | undefined
  const setKeyboard = (on: boolean) => {
    if (on === keyboard) return
    keyboard = on
    window.clearInterval(scan)
    if (on) {
      listen()
      // Tool tabs opened later get the listeners too
      scan = window.setInterval(listen, 2000)
      void api.window.showInformationMessage(plainText(KEYBOARD_HELP))
    } else {
      release()
    }
    render()
  }

  // A real controller, read through the browser's Gamepad API. It is joystick 0, or joystick 1 while the keyboard
  // stands in as joystick 0. The browser only reports a controller once one of its buttons has been pressed.
  let controller: string | undefined
  let lastPad: DsMessage | undefined
  let padTimer: number | undefined
  const firstPad = () => [...(navigator.getGamepads?.() ?? [])].find((pad) => pad?.connected && pad.mapping === 'standard') ?? undefined
  const pollPad = () => {
    const pad = firstPad()
    const name = pad?.id.replace(/\s*\(.*\)\s*$/, '') || (pad ? 'Controller' : undefined)
    // A controller that goes away mid-drive must not leave its last stick position with the robot
    if (!pad && lastPad && host.status() === 'running') {
      host.send(gamepadMessage({ axes: [], buttons: [] }, Number(lastPad.device)))
      host.send({ type: 'DriverStation', device: '', data: { '>new_data': true } })
    }
    if (name !== controller) {
      controller = name
      lastPad = undefined
      render()
    }
    if (!pad) {
      window.clearInterval(padTimer)
      padTimer = undefined
      return
    }
    if (host.status() !== 'running') return
    const message = gamepadMessage(pad, keyboard ? 1 : 0)
    if (sameJoystick(lastPad, message)) return
    lastPad = message
    host.send(message)
    host.send({ type: 'DriverStation', device: '', data: { '>new_data': true } })
  }
  const watchPad = () => {
    // One robot loop is 20 ms, so reading faster gains nothing
    padTimer ??= window.setInterval(pollPad, 20)
    pollPad()
  }
  window.addEventListener('gamepadconnected', watchPad)
  window.addEventListener('gamepaddisconnected', pollPad)

  host.onStatus((status) => {
    // A new robot program has not seen the controller yet
    lastPad = undefined
    // A new robot program starts disabled, and an e-stop ends with the program
    if (status !== 'running') {
      endPractice()
      state = DISABLED
      enabledAt = undefined
      joystick.clear()
      keys.clear()
    }
    render()
  })

  api.commands.registerCommand('wpilib.ds.enableTeleop', () => apply({ type: 'enable', mode: 'teleoperated' }))
  api.commands.registerCommand('wpilib.ds.enableAutonomous', () => apply({ type: 'enable', mode: 'autonomous' }))
  api.commands.registerCommand('wpilib.ds.enableTest', () => apply({ type: 'enable', mode: 'test' }))
  api.commands.registerCommand('wpilib.ds.disable', () => apply({ type: 'disable' }))
  api.commands.registerCommand('wpilib.ds.estop', () => apply({ type: 'estop' }))
  api.commands.registerCommand('wpilib.ds.practice', startPractice)
  // A caller such as a lesson passes true or false to set it; the command palette passes nothing and toggles
  api.commands.registerCommand('wpilib.ds.toggleKeyboard', (on?: unknown) => setKeyboard(typeof on === 'boolean' ? on : !keyboard))
  registerCustomView({
    id: VIEW_ID,
    name: 'Driver Station',
    location: ViewContainerLocation.Panel,
    renderBody: (container) =>
      renderDsPanel(container, {
        state: () => state,
        mode: () => lastMode,
        running: () => host.status() === 'running',
        keyboard: () => keyboard,
        controller: () => controller,
        practice: () => practice?.phase,
        practiceTimes: () => practiceTimes,
        setPracticeTimes(times) {
          practiceTimes = times
          render()
        },
        startPractice,
        stopPractice() {
          if (practice) apply({ type: 'disable' })
        },
        station: () => station,
        enabledSeconds: () => (enabledAt === undefined ? undefined : (performance.now() - enabledAt) / 1000),
        // As on the real Driver Station, changing the mode disables the robot
        selectMode(mode) {
          if (state.enabled) apply({ type: 'disable' })
          lastMode = mode
          render()
        },
        enable: () => apply({ type: 'enable', mode: lastMode }),
        disable: () => apply({ type: 'disable' }),
        estop: () => apply({ type: 'estop' }),
        setKeyboard,
        tunables: () => tunableNumbers(ntServer()?.getTopics() ?? []),
        setTunable: (topic, value) => ntServer()?.publish(topic, 'double', value),
        setStation(next) {
          station = next
          if (host.status() === 'running') host.send(dsMessage(state, station))
          render()
        },
        onChange(listener) {
          listeners.add(listener)
          return { dispose: () => listeners.delete(listener) }
        }
      })
  })
  api.commands.registerCommand('wpilib.ds.show', () => api.commands.executeCommand(`${VIEW_ID}.focus`))

  render()
}
