import type * as vscode from 'vscode'
import { SIM_HOST_GLOBAL, type SimHost } from '@frc-dev-wasm/runtime'
import { plainText } from '../plainText'
import { DISABLED, DsKeys, KeyboardJoystick, describe, dsMessage, isDriveKey, reduce, type DsState, type RobotMode } from './core'

// A small Driver Station for the running simulation: enable, disable, e-stop and keyboard driving, without the
// Simulation GUI. It talks to the robot program through the sim host, as the Simulation GUI does.

const CATEGORY = 'WPILib'

export const DS_COMMANDS = [
  { command: 'wpilib.ds.show', title: 'Driver Station', category: CATEGORY },
  { command: 'wpilib.ds.enableTeleop', title: 'Driver Station: Enable Teleop', category: CATEGORY },
  { command: 'wpilib.ds.enableAutonomous', title: 'Driver Station: Enable Autonomous', category: CATEGORY },
  { command: 'wpilib.ds.enableTest', title: 'Driver Station: Enable Test', category: CATEGORY },
  { command: 'wpilib.ds.disable', title: 'Driver Station: Disable', category: CATEGORY },
  { command: 'wpilib.ds.estop', title: 'Driver Station: Emergency Stop', category: CATEGORY },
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
  const joystick = new KeyboardJoystick()
  const keys = new DsKeys()

  const item = api.window.createStatusBarItem(api.StatusBarAlignment.Left, 99)
  item.command = 'wpilib.ds.show'
  const render = () => {
    item.text = `$(${state.enabled ? 'play' : 'debug-stop'}) ${describe(state)}${keyboard ? ' $(keyboard)' : ''}`
    item.tooltip = keyboard ? KEYBOARD_HELP : 'Driver Station'
    item.backgroundColor = state.estopped ? new api.ThemeColor('statusBarItem.errorBackground') : state.enabled ? new api.ThemeColor('statusBarItem.warningBackground') : undefined
    if (host.status() === 'stopped') item.hide()
    else item.show()
  }

  const apply = (action: Parameters<typeof reduce>[1]) => {
    if (host.status() === 'stopped') {
      void api.window.showInformationMessage('Start a simulation first: the Driver Station controls a running robot program.')
      return
    }
    state = reduce(state, action)
    if (state.enabled) lastMode = state.mode
    host.send(dsMessage(state))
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

  host.onStatus((status) => {
    // A new robot program starts disabled, and an e-stop ends with the program
    if (status !== 'running') {
      state = DISABLED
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
  // A caller such as a lesson passes true or false to set it; the command palette passes nothing and toggles
  api.commands.registerCommand('wpilib.ds.toggleKeyboard', (on?: unknown) => setKeyboard(typeof on === 'boolean' ? on : !keyboard))
  api.commands.registerCommand('wpilib.ds.show', async () => {
    const picked = await api.window.showQuickPick(
      [
        { label: '$(play) Enable Teleop', command: 'wpilib.ds.enableTeleop' },
        { label: '$(play) Enable Autonomous', command: 'wpilib.ds.enableAutonomous' },
        { label: '$(play) Enable Test', command: 'wpilib.ds.enableTest' },
        { label: '$(debug-stop) Disable', command: 'wpilib.ds.disable' },
        { label: '$(error) Emergency Stop', command: 'wpilib.ds.estop' },
        { label: `$(keyboard) Keyboard Driving: turn ${keyboard ? 'off' : 'on'}`, command: 'wpilib.ds.toggleKeyboard' }
      ],
      { placeHolder: `Driver Station: ${describe(state)}` }
    )
    if (picked) await api.commands.executeCommand(picked.command)
  })

  render()
}
