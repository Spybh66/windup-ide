import type * as vscode from 'vscode'
import { registerCustomView, ViewContainerLocation } from '@codingame/monaco-vscode-workbench-service-override/common'
import { SIM_HOST_GLOBAL, type SimHost } from '@frc-dev-wasm/runtime'
import { plainText } from '../plainText'
import { FUEL_SETTING } from '../fieldfuel'
import { Battery, DISABLED, DsKeys, KeyboardJoystick, OPERATOR_KEYS, assignGamepads, describe, dsMessage, PRACTICE_TIMES, gamepadMessage, isEditable, practicePhase, reduce, sameJoystick, tunableNumbers, type PracticePhase, type PracticeTimes, type DsMessage, type DsState, type GamepadSource, type RobotMode, type Station } from './core'
import { KEYS_NOTE, OPERATOR_NOTE, renderDsPanel } from './panel'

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

const KEYBOARD_HELP = `Keyboard driving: ${KEYS_NOTE} ${OPERATOR_NOTE}`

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
  const driverKeys = new KeyboardJoystick()
  const operatorKeys = new KeyboardJoystick(OPERATOR_KEYS)
  const battery = new Battery()
  const keys = new DsKeys()

  const item = api.window.createStatusBarItem(api.StatusBarAlignment.Left, 99)
  item.command = 'wpilib.ds.show'
  const render = () => {
    item.text = `$(${state.enabled ? 'play' : 'debug-stop'}) ${describe(state)}${keyboard ? ' $(keyboard)' : ''}${pads.length ? ' $(game)' : ''}${battery.brownedOut ? ' $(warning) Brownout' : ''}`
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
    if (state.enabled && !was) battery.restart()
    host.send(dsMessage(state, station))
    render()
  }
  // Every gamepad, by number: the keyboard's two and the real controllers. A number is sent when its state changes,
  // and one that nothing plays any more is sent at rest, so the robot is not left with its last stick position.
  let sources: GamepadSource[] = []
  const lastSent = new Map<number, DsMessage>()
  const REST = { axes: [], buttons: [] }
  const readSource = (source: GamepadSource, device: number): DsMessage | undefined => {
    if (source.kind === 'controller') {
      const pad = pads.find((p) => p.index === source.index)
      return pad && gamepadMessage(pad, device)
    }
    const message = (source.kind === 'driverKeys' ? driverKeys : operatorKeys).message(device)
    // Keys that were never pressed leave the number alone: the Simulation GUI may play it
    return lastSent.has(device) || !sameJoystick(message, new KeyboardJoystick().message(device)) ? message : undefined
  }
  const sendGamepads = () => {
    if (host.status() !== 'running') return
    let changed = false
    for (const device of new Set([...lastSent.keys(), ...sources.keys()])) {
      const source = sources[device] as GamepadSource | undefined
      const message = source ? readSource(source, device) : gamepadMessage(REST, device)
      if (!message) continue
      if (!sameJoystick(lastSent.get(device), message)) {
        host.send(message)
        changed = true
      }
      if (source) lastSent.set(device, message)
      else lastSent.delete(device)
    }
    if (changed) host.send({ type: 'DriverStation', device: '', data: { '>new_data': true } })
  }

  const onKey = (down: boolean) => (event: KeyboardEvent) => {
    if (!keyboard || host.status() !== 'running' || isEditable(event.target) || event.ctrlKey || event.metaKey || event.altKey) return
    const action = keys.set(event.code, down)
    if (action) {
      apply(action === 'enable' ? { type: 'enable', mode: lastMode } : { type: action })
      event.preventDefault()
      return
    }
    // The operator's keys do nothing while a controller plays gamepad 1, and are left to the page
    const played = driverKeys.has(event.code) ? driverKeys : operatorKeys.has(event.code) && sources.some((source) => source.kind === 'operatorKeys') ? operatorKeys : undefined
    if (!played) return
    if (played.set(event.code, down)) sendGamepads()
    event.preventDefault()
    event.stopPropagation()
  }
  const keyDown = onKey(true)
  const keyUp = onKey(false)
  const release = () => {
    keys.clear()
    driverKeys.clear()
    operatorKeys.clear()
    sendGamepads()
  }
  // A frame that reloads keeps its window object and loses its listeners, so every scan adds them. Adding one that is
  // still there does nothing
  const listen = () => {
    for (const target of sameOriginWindows(window)) {
      target.addEventListener('keydown', keyDown, true)
      target.addEventListener('keyup', keyUp, true)
      target.addEventListener('blur', release)
    }
  }
  let scan: number | undefined
  const setKeyboard = (on: boolean) => {
    if (on === keyboard) return
    keyboard = on
    sources = assignGamepads(keyboard, pads.map((pad) => pad.index))
    window.clearInterval(scan)
    if (on) {
      listen()
      // Tool tabs opened or reloaded later get the listeners too
      scan = window.setInterval(listen, 2000)
      void api.window.showInformationMessage(plainText(KEYBOARD_HELP))
    } else {
      release()
    }
    render()
  }

  // Real controllers, read through the browser's Gamepad API. They follow the keyboard's gamepad 0 while keyboard
  // driving is on. The browser only reports a controller once one of its buttons has been pressed.
  let pads: Gamepad[] = []
  let padTimer: number | undefined
  const padName = (pad: Gamepad) => pad.id.replace(/\s*\(.*\)\s*$/, '') || 'Controller'
  const pollPad = () => {
    const before = pads.map((pad) => pad.index).join()
    pads = [...(navigator.getGamepads?.() ?? [])].filter((pad): pad is Gamepad => pad !== null && pad.connected && pad.mapping === 'standard')
    const changed = pads.map((pad) => pad.index).join() !== before
    if (changed) {
      sources = assignGamepads(keyboard, pads.map((pad) => pad.index))
      operatorKeys.clear()
    }
    sendGamepads()
    if (changed) render()
    if (pads.length === 0) {
      window.clearInterval(padTimer)
      padTimer = undefined
    }
  }
  const watchPad = () => {
    // One robot loop is 20 ms, so reading faster gains nothing
    padTimer ??= window.setInterval(pollPad, 20)
    pollPad()
  }
  window.addEventListener('gamepadconnected', watchPad)
  window.addEventListener('gamepaddisconnected', pollPad)

  // The panel's clock redraws the voltage, so only a brownout that begins or ends draws at once
  host.listen((messages) => {
    const was = battery.brownedOut
    for (const message of messages) {
      const volts = message.type === 'Systemcore' ? message.data['>vin_voltage'] : undefined
      if (typeof volts === 'number') battery.update(volts)
    }
    if (battery.brownedOut !== was) render()
  })

  host.onStatus((status) => {
    // A new robot program has not seen any gamepad yet
    lastSent.clear()
    // A new robot program starts disabled, and an e-stop ends with the program
    if (status !== 'running') {
      endPractice()
      state = DISABLED
      enabledAt = undefined
      driverKeys.clear()
      operatorKeys.clear()
      keys.clear()
      battery.clear()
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
  const setFuel = (on: boolean) => void api.workspace.getConfiguration().update(FUEL_SETTING, on, api.ConfigurationTarget.Global)
  api.workspace.onDidChangeConfiguration((event) => event.affectsConfiguration(FUEL_SETTING) && render())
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
        gamepads: () =>
          sources.map((source) => {
            if (source.kind !== 'controller') return source.kind === 'driverKeys' ? 'keyboard, driver keys' : 'keyboard, operator keys'
            const pad = pads.find((p) => p.index === source.index)
            return pad ? padName(pad) : 'Controller'
          }),
        battery: () => battery,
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
        fuel: () => api.workspace.getConfiguration().get(FUEL_SETTING) === true,
        setFuel,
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
