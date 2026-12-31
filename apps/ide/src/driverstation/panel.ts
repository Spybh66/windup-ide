import { STATIONS, describe, formatElapsed, practiceSeconds, type Battery, type DsState, type PracticePhase, type PracticeTimes, type RobotMode, type Station, type TunableNumber } from './core'

// The Driver Station panel: the controls a driver has at a match, drawn with the workbench's own colors.
// It holds no state of its own. Everything it shows comes from the model, and every button calls the model.

export interface DsPanelModel {
  state(): DsState
  /** The mode Enable starts. */
  mode(): RobotMode
  /** True while a robot program runs. */
  running(): boolean
  keyboard(): boolean
  /** What plays each gamepad, by number from 0. */
  gamepads(): string[]
  /** The simulated battery. Its voltage is undefined until the robot program reports one. */
  battery(): Pick<Battery, 'volts' | 'lowest' | 'brownedOut' | 'brownouts'>
  station(): Station | undefined
  /** Seconds since the robot was enabled, or undefined while it is disabled. */
  enabledSeconds(): number | undefined
  selectMode(mode: RobotMode): void
  enable(): void
  disable(): void
  estop(): void
  setKeyboard(on: boolean): void
  /** Whether fuel lies on the simulated field. */
  fuel(): boolean
  setFuel(on: boolean): void
  /** The part of the practice match now running, or undefined when none is. */
  practice(): PracticePhase | undefined
  practiceTimes(): PracticeTimes
  setPracticeTimes(times: PracticeTimes): void
  startPractice(): void
  stopPractice(): void
  setStation(station: Station): void
  /** The numbers the robot program offers for tuning. */
  tunables(): TunableNumber[]
  setTunable(topic: string, value: number): void
  onChange(listener: () => void): { dispose(): void }
}

const STYLE = `
.ds-panel { display: flex; flex-wrap: wrap; gap: 18px 28px; padding: 12px 16px; align-items: flex-start; overflow: auto; height: 100%; box-sizing: border-box; }
.ds-panel .ds-group { display: flex; flex-direction: column; gap: 6px; }
.ds-panel .ds-label { color: var(--vscode-descriptionForeground); font-size: 0.85em; text-transform: uppercase; letter-spacing: 0.04em; }
.ds-panel .ds-row { display: flex; gap: 6px; flex-wrap: wrap; }
.ds-panel button, .ds-panel select { font: inherit; border: 1px solid var(--vscode-button-border, transparent); border-radius: 3px; padding: 5px 12px; cursor: pointer; background: var(--vscode-button-secondaryBackground); color: var(--vscode-button-secondaryForeground); }
.ds-panel select { background: var(--vscode-dropdown-background); color: var(--vscode-dropdown-foreground); border-color: var(--vscode-dropdown-border); }
.ds-panel button.selected { background: var(--vscode-button-background); color: var(--vscode-button-foreground); }
.ds-panel button:disabled { opacity: 0.5; cursor: default; }
.ds-panel button.ds-enable, .ds-panel button.ds-disable, .ds-panel button.ds-estop { font-weight: 600; min-width: 92px; padding: 9px 14px; color: var(--vscode-button-foreground); }
.ds-panel button.ds-enable { background: var(--vscode-charts-green); }
.ds-panel button.ds-disable { background: var(--vscode-charts-red); }
.ds-panel button.ds-estop { background: var(--vscode-statusBarItem-errorBackground); color: var(--vscode-statusBarItem-errorForeground); }
.ds-panel .ds-status { font-size: 1.25em; font-weight: 600; }
.ds-panel .ds-status.enabled { color: var(--vscode-charts-green); }
.ds-panel .ds-status.estopped { color: var(--vscode-charts-red); }
.ds-panel .ds-volts { font-size: 1.25em; font-weight: 600; }
.ds-panel .ds-volts.low { color: var(--vscode-charts-red); }
.ds-panel .ds-seconds { width: 5em; font: inherit; padding: 3px 6px; border: 1px solid var(--vscode-input-border, transparent); border-radius: 3px; background: var(--vscode-input-background); color: var(--vscode-input-foreground); }
.ds-panel .ds-note { color: var(--vscode-descriptionForeground); max-width: 46ch; line-height: 1.4; }
.ds-panel .ds-tunables { display: grid; grid-template-columns: auto 7em; gap: 4px 10px; align-items: center; max-height: 11em; overflow: auto; }
.ds-panel .ds-tunables input { width: 7em; }
.ds-panel label { display: flex; gap: 6px; align-items: center; cursor: pointer; }
`

const MODES: Array<{ mode: RobotMode; label: string }> = [
  { mode: 'teleoperated', label: 'Teleop' },
  { mode: 'autonomous', label: 'Autonomous' },
  { mode: 'test', label: 'Test' }
]
const STATION_LABELS: Record<Station, string> = { red1: 'Red 1', red2: 'Red 2', red3: 'Red 3', blue1: 'Blue 1', blue2: 'Blue 2', blue3: 'Blue 3' }
export const KEYS_NOTE =
  'W A S D is the left stick, the arrow keys the right stick, Q and E the triggers, J K U I the A B X Y buttons, O and P the bumpers, 1 2 3 4 the D-pad up, down, left and right. Enter disables, Space e-stops, and [ ] \\ held together enable. Keys typed into an editor or a text box are left alone.'
export const OPERATOR_NOTE =
  'A second set of keys plays gamepad 1 for an operator: T F G H is the left stick, R and Y the triggers, Z X C V the A B X Y buttons, B and N the bumpers, 7 8 9 0 the D-pad.'

function make<K extends keyof HTMLElementTagNameMap>(tag: K, className?: string, text?: string): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag)
  if (className) element.className = className
  if (text !== undefined) element.textContent = text
  return element
}

/** Draws the panel into a container and keeps it in step with the model until disposed. */
export function renderDsPanel(container: HTMLElement, model: DsPanelModel): { dispose(): void } {
  const style = make('style')
  style.textContent = STYLE
  const root = make('div', 'ds-panel')
  container.append(style, root)

  const group = (label: string, ...children: HTMLElement[]) => {
    const element = make('div', 'ds-group')
    element.append(make('div', 'ds-label', label), ...children)
    root.append(element)
    return element
  }
  const row = (...children: HTMLElement[]) => {
    const element = make('div', 'ds-row')
    element.append(...children)
    return element
  }

  const status = make('div', 'ds-status')
  const time = make('div', 'ds-note')
  group('Robot', status, time)

  const modeButtons = MODES.map(({ mode, label }) => {
    const button = make('button', undefined, label)
    button.addEventListener('click', () => model.selectMode(mode))
    return { mode, button }
  })
  const volts = make('div', 'ds-volts')
  const lowest = make('div', 'ds-note')
  group('Battery', volts, lowest)

  group('Mode', row(...modeButtons.map((m) => m.button)))

  const enable = make('button', 'ds-enable', 'Enable')
  enable.addEventListener('click', () => model.enable())
  const disable = make('button', 'ds-disable', 'Disable')
  disable.addEventListener('click', () => model.disable())
  const estop = make('button', 'ds-estop', 'E-Stop')
  estop.title = 'Stops the robot until the robot program is started again'
  estop.addEventListener('click', () => model.estop())
  group('Control', row(enable, disable, estop))

  const station = make('select')
  station.setAttribute('aria-label', 'Alliance station')
  station.append(new Option('Not set', ''), ...STATIONS.map((value) => new Option(STATION_LABELS[value], value)))
  station.addEventListener('change', () => {
    if (station.value) model.setStation(station.value as Station)
  })
  group('Alliance station', station)

  const keyboard = make('input')
  keyboard.type = 'checkbox'
  keyboard.addEventListener('change', () => model.setKeyboard(keyboard.checked))
  const keyboardLabel = make('label')
  keyboardLabel.append(keyboard, 'Use the keyboard as gamepads')
  const gamepads = make('div', 'ds-note')
  gamepads.style.whiteSpace = 'pre-line'
  const operatorNote = make('div', 'ds-note', OPERATOR_NOTE)
  group('Gamepads', gamepads, keyboardLabel, make('div', 'ds-note', KEYS_NOTE), operatorNote)

  const practice = make('button', undefined, 'Start a practice match')
  practice.addEventListener('click', () => (model.practice() ? model.stopPractice() : model.startPractice()))
  const seconds = (label: string, key: 'autonomous' | 'teleop') => {
    const input = make('input')
    input.type = 'number'
    input.min = '0'
    input.max = '600'
    input.className = 'ds-seconds'
    input.setAttribute('aria-label', `${label} seconds`)
    input.addEventListener('change', () => {
      const times = model.practiceTimes()
      model.setPracticeTimes({ ...times, [key]: practiceSeconds(input.value, times[key]) })
    })
    const wrap = make('label')
    wrap.append(`${label} `, input, ' s')
    return { input, wrap }
  }
  const autoSeconds = seconds('Autonomous', 'autonomous')
  const teleopSeconds = seconds('Teleop', 'teleop')
  const practiceNote = make('div', 'ds-note')
  group('Practice match', row(practice), row(autoSeconds.wrap, teleopSeconds.wrap), practiceNote)

  const fuel = make('input')
  fuel.type = 'checkbox'
  fuel.addEventListener('change', () => model.setFuel(fuel.checked))
  const fuelLabel = make('label')
  fuelLabel.append(fuel, 'Put fuel on the field')
  group('Field', fuelLabel, make('div', 'ds-note', 'For a robot with the KitBot rollers. It appears once the program reports where the robot is, and AdvantageScope draws it from the topic /FieldFuel/Positions.'))
  // One box per number the robot program lets a person change. Enter or leaving the box sends the number.
  const tunableList = make('div', 'ds-tunables')
  const tunableNote = make('div', 'ds-note')
  group('Tunable numbers', tunableList, tunableNote)
  const tunableInputs = new Map<string, HTMLInputElement>()
  const updateTunables = () => {
    const tunables = model.tunables()
    if (tunables.length !== tunableInputs.size || tunables.some((t) => !tunableInputs.has(t.topic))) {
      tunableList.replaceChildren()
      tunableInputs.clear()
      for (const tunable of tunables) {
        const input = make('input', 'ds-seconds')
        input.type = 'number'
        input.step = 'any'
        input.title = tunable.topic
        input.setAttribute('aria-label', tunable.label)
        const send = () => {
          const value = Number(input.value)
          if (input.value.trim() !== '' && Number.isFinite(value)) model.setTunable(tunable.topic, value)
        }
        input.addEventListener('change', send)
        // Enter leaves the box, so the keys drive the robot again
        input.addEventListener('keydown', (event) => {
          if (event.key === 'Enter') input.blur()
        })
        tunableInputs.set(tunable.topic, input)
        tunableList.append(make('span', undefined, tunable.label), input)
      }
    }
    for (const tunable of tunables) {
      const input = tunableInputs.get(tunable.topic)
      if (input && document.activeElement !== input) input.value = String(tunable.value)
    }
    tunableNote.textContent = tunables.length ? 'A number set here lasts until the program stops. Put it in the code to keep it.' : 'The running program has no tunable numbers.'
  }

  const PHASES = { autonomous: 'Autonomous', gap: 'Pause before teleop', teleop: 'Teleop', done: 'Match over' }
  const update = () => {
    const state = model.state()
    const running = model.running()
    status.textContent = running ? describe(state) : 'No robot program running'
    status.className = `ds-status${state.estopped ? ' estopped' : state.enabled ? ' enabled' : ''}`
    const seconds = model.enabledSeconds()
    time.textContent = !running ? 'Start a simulation to use the controls.' : seconds === undefined ? 'Not enabled' : `Enabled for ${formatElapsed(seconds)}`
    for (const { mode, button } of modeButtons) {
      button.classList.toggle('selected', model.mode() === mode)
      button.setAttribute('aria-pressed', String(model.mode() === mode))
      button.disabled = !running
    }
    enable.disabled = !running || state.enabled || state.estopped
    disable.disabled = !running || !state.enabled
    estop.disabled = !running || state.estopped
    station.disabled = !running
    station.value = model.station() ?? ''
    keyboard.checked = model.keyboard()
    fuel.checked = model.fuel()
    const phase = model.practice()
    practice.textContent = phase ? 'Stop the practice match' : 'Start a practice match'
    practice.disabled = !running || state.estopped
    practiceNote.textContent = phase ? `${PHASES[phase.name]}: ${formatElapsed(Math.ceil(phase.remaining))} left` : 'Runs autonomous, a short pause, then teleop, as at an event.'
    for (const { input, key } of [
      { input: autoSeconds.input, key: 'autonomous' as const },
      { input: teleopSeconds.input, key: 'teleop' as const }
    ]) {
      input.disabled = phase !== undefined
      if (document.activeElement !== input) input.value = String(model.practiceTimes()[key])
    }
    const players = model.gamepads()
    gamepads.textContent = [
      ...players.map((name, number) => `Gamepad ${number}: ${name}`),
      ...(players.some((name) => !name.startsWith('keyboard')) ? [] : ['No controller found. Plug one in and press any of its buttons.'])
    ].join('\n')
    operatorNote.textContent = model.keyboard() && players.length > 1 && !players[1].startsWith('keyboard') ? 'The controller plays gamepad 1, so the operator keys are off.' : OPERATOR_NOTE
    const battery = model.battery()
    volts.textContent = battery.volts === undefined ? 'Not reported' : `${battery.volts.toFixed(1)} V${battery.brownedOut ? ' Brownout' : ''}`
    volts.classList.toggle('low', battery.brownedOut)
    const times = battery.brownouts === 1 ? 'once' : `${battery.brownouts} times`
    lowest.textContent = battery.lowest === undefined ? '' : `Lowest since enabled: ${battery.lowest.toFixed(1)} V${battery.brownouts ? `. Browned out ${times}.` : ''}`
    updateTunables()
  }
  update()
  const subscription = model.onChange(update)
  // The clock and the battery move without any change in the model
  const tick = window.setInterval(() => {
    if (model.running()) update()
    else if (tunableInputs.size) updateTunables()
  }, 500)

  return {
    dispose() {
      subscription.dispose()
      window.clearInterval(tick)
      style.remove()
      root.remove()
    }
  }
}
