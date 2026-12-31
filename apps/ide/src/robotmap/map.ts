// What a robot program is made of: its devices with their ports, its mechanisms with their commands, and which control
// runs which command.
import { exclusive } from './branches.ts'
import { sourceOf, type JavaFile, type Range } from './java.ts'
import type { Named, Place, Project } from './project.ts'

/** Where to go in the source, as text offsets. */
export interface Location {
  path: string
  start: number
  end: number
}

/** The kinds of port. A number can be used once in each, and on CAN once for each kind of device. */
export type PortKind = 'CAN' | 'PWM' | 'DIO' | 'analog' | 'expansion hub'

export interface Device {
  name: string
  type: string
  port?: PortKind
  number?: number
  /** The CAN bus or hub. Empty is the robot controller's own, undefined is one that could not be worked out. */
  bus?: string
  /** What the program wrote for the port when it could not be worked out. */
  written?: string
  owner: string
  at: Location
  /** Where each device is made and through which calls. Not shown. */
  places: Place[]
}

export interface Binding {
  /** The controller's variable name, or nothing for a trigger that is not on a controller. */
  controller?: string
  trigger: string
  event: string
  command: string
  at: Location
  place: Place
}

export interface Controller {
  name: string
  type: string
  port?: number
  at: Location
}

export interface Mechanism {
  name: string
  commands: { name: string; at: Location }[]
  defaultCommand?: { text: string; at: Location }
  at: Location
}

export interface RobotMap {
  devices: Device[]
  mechanisms: Mechanism[]
  controllers: Controller[]
  bindings: Binding[]
}

export const MECHANISM_TYPES = new Set(['SubsystemBase', 'Subsystem', 'Mechanism', 'PIDSubsystem', 'ProfiledPIDSubsystem', 'TrapezoidProfileSubsystem'])
/** What each binding method waits for, on a button and on any other trigger. */
export const EVENTS: Record<string, [button: string, trigger: string]> = {
  onTrue: ['when pressed', 'when it becomes true'],
  onFalse: ['when released', 'when it becomes false'],
  whileTrue: ['while held', 'while true'],
  whileFalse: ['while not held', 'while false'],
  toggleOnTrue: ['on and off with each press', 'on and off each time it becomes true'],
  toggleOnFalse: ['on and off with each release', 'on and off each time it becomes false'],
  onChange: ['when pressed or released', 'when it changes']
}

interface DeviceKind {
  port: PortKind
  /** The arguments that hold ports, after the ones that name the bus. */
  ports: number[]
  bus?: number
}

const CTRE: DeviceKind = { port: 'CAN', ports: [0], bus: 1 }
const PWM: DeviceKind = { port: 'PWM', ports: [0] }
const DIO: DeviceKind = { port: 'DIO', ports: [0] }
const HUB: DeviceKind = { port: 'expansion hub', ports: [1], bus: 0 }
const KINDS: Record<string, DeviceKind> = {
  TalonFX: CTRE, TalonFXS: CTRE, CANcoder: CTRE, Pigeon2: CTRE, CANrange: CTRE, CANdi: CTRE, CANdle: CTRE,
  TalonSRX: CTRE, VictorSPX: CTRE, WPI_TalonSRX: CTRE, WPI_VictorSPX: CTRE,
  Servo: PWM, Spark: PWM, Talon: PWM, VictorSP: PWM, Victor: PWM, SD540: PWM, Koors40: PWM,
  DigitalInput: DIO, DigitalOutput: DIO, DutyCycleEncoder: DIO, DutyCycle: DIO, AddressableLED: DIO, Encoder: { port: 'DIO', ports: [0, 1] },
  AnalogInput: { port: 'analog', ports: [0] }, AnalogEncoder: { port: 'analog', ports: [0] }, AnalogPotentiometer: { port: 'analog', ports: [0] },
  ExpansionHubMotor: HUB, ExpansionHubServo: HUB
}

/** CAN devices share a number only with another kind of device. Motor controllers of one maker are one kind. */
export function canKind(type: string): string {
  if (/^(TalonFXS?|(WPI_)?(TalonSRX|VictorSPX))$/.test(type)) return 'CTRE motor controller'
  if (/^Spark(Max|Flex)$/.test(type)) return 'REV motor controller'
  return type
}

function kindOf(type: string, args: Range[]): DeviceKind | undefined {
  // REV puts the motor type last, and a bus number before the ID since 2027
  if (/^Spark(Max|Flex)$/.test(type)) return args.length >= 3 ? { port: 'CAN', ports: [1], bus: 0 } : { port: 'CAN', ports: [0] }
  return Object.hasOwn(KINDS, type) ? KINDS[type] : /^PWM(?!MotorController)[A-Z]\w*$/.test(type) && !type.endsWith('Sim') ? PWM : undefined
}

export const isController = (type: string | undefined): boolean => !!type && /(Gamepad|Joystick|HID|(Xbox|PS[45]|DualShock4|DualSense|LogitechF310|Stadia|SwitchPro)Controller(?!Sim)\w*)$/.test(type)

/** `kFrontLeftDriveMotorId` and `FRONT_LEFT_DRIVE_ID` as words. */
export function words(name: string): string {
  const text = name
    .replace(/^k(?=[A-Z])/, '')
    .replace(/_/g, ' ')
    .replace(/([a-z\d])([A-Z])/g, '$1 $2')
    .replace(/\bCAN\b/g, '')
    .replace(/ (id|port|channel)$/i, '')
    .trim()
    .toLowerCase()
  return text ? text[0].toUpperCase() + text.slice(1) : name
}

export function locate(file: JavaFile, [start, end]: Range): Location {
  const last = file.tokens[Math.max(start, end - 1)]
  return { path: file.path, start: file.tokens[start].at, end: last.at + last.text.length }
}

const short = (text: string) => (text.length > 80 ? `${text.slice(0, 77)}...` : text)

/** The mechanism a device belongs to: the class it is made in or handed to, else the one in the same package. */
function ownerOf(project: Project, places: Place[]): string {
  for (const place of places) {
    for (let cls = project.classAt(place); cls; cls = cls.outer) if (project.isA(cls, MECHANISM_TYPES)) return cls.name
    for (let i = place.token - 1; i > 0; i--) {
      if (place.file.match[i] > place.token && place.file.tokens[i].text === '{' && place.file.tokens[i - 1]?.text === ')') break
      if (place.file.tokens[i].text !== 'new') continue
      const made = project.madeAt({ file: place.file, token: i })
      if (made && made.end > place.token && project.isA(project.findClass(made.type, place.file), MECHANISM_TYPES)) return made.type
    }
  }
  for (const { file } of places) {
    const near = project.allClasses().filter((c) => c.file.pkg === file.pkg && project.isA(c, MECHANISM_TYPES))
    if (near.length === 1) return near[0].name
  }
  let cls = project.classAt(places[places.length - 1])
  while (cls?.outer) cls = cls.outer
  return cls?.name ?? 'Robot'
}

/** The variable or parameter a new object is given to. */
function variableOf(file: JavaFile, token: number): string | undefined {
  return file.tokens[token - 1]?.text === '=' && file.tokens[token - 2]?.kind === 'id' ? file.tokens[token - 2].text : undefined
}

function readDevices(project: Project): Device[] {
  const devices: Device[] = []
  const known = new Set<unknown>()
  const drives = project.allClasses().filter((c) => /drive|swerve/i.test(c.name) && project.isA(c, MECHANISM_TYPES))

  // The swerve project that CTRE's Tuner X writes makes its devices inside CTRE's library
  for (const call of project.calls('createModuleConstants')) {
    const { file } = call.place
    ;['TalonFX', 'TalonFX', 'CANcoder'].forEach((type, i) => {
      if (call.args[i]) addTuner(type, file, call.args[i], call.place)
    })
  }
  for (const call of project.calls('withPigeonId')) if (call.args[0]) addTuner('Pigeon2', call.place.file, call.args[0], call.place)
  function addTuner(type: string, file: JavaFile, arg: Range, place: Place): void {
    for (const { result } of project.resolve(place, [arg])) {
      const id = result[0]
      if (typeof id?.value !== 'number') continue
      if (id.from) known.add(id.from)
      const network = project.calls('withNetwork').find((c) => c.place.file === file)
      const bus = network?.args[0] && project.resolve(network.place, [network.args[0]])[0]?.result[0]?.value
      devices.push({ name: id.from ? words(id.from.name) : type, type, port: 'CAN', number: id.value, bus: network ? (bus === undefined ? undefined : String(bus)) : '', owner: drives.length === 1 ? drives[0].name : 'Swerve drive', at: id.from ? locate(id.from.cls.file, [id.from.at, id.from.at + 1]) : locate(file, arg), places: [{ file, token: arg[0] }] })
    }
  }

  // `new X(...)` or a call, up to its closing bracket
  const whole = (place: Place) => locate(place.file, [place.token, (project.madeAt(place)?.end ?? place.file.match[place.token + 1]) + 1])
  const types = new Set(project.files.flatMap((f) => f.tokens.flatMap((t, i) => (t.text === 'new' ? [project.madeAt({ file: f, token: i })?.type ?? ''] : []))))
  for (const type of types) {
    // A class of the project with a device's name is the project's own
    for (const { place, args } of project.creations(type)) {
      const kind = kindOf(type, args)
      if (!kind || project.findClass(type, place.file)) continue
      const ports = kind.ports.filter((i) => args[i]).map((i) => args[i])
      const busArg = kind.bus !== undefined ? args[kind.bus] : undefined
      if (!ports.length) continue
      const variable = variableOf(place.file, place.token)
      for (const { result, through } of project.resolve(place, busArg ? [...ports, busArg] : ports)) {
        const bus = busArg ? result[ports.length] : undefined
        const places = [place, ...through.map((c) => c.place)]
        const owner = ownerOf(project, places)
        ports.forEach((range, i) => {
          const found: Named | undefined = result[i]
          if (typeof found?.value !== 'number') {
            if (i === 0 && !through.length) devices.push({ name: variable ? words(variable) : type, type, port: kind.port, written: sourceOf(place.file, range), owner, at: whole(place), places })
            return
          }
          if (found.from && known.has(found.from)) return
          const outer = through.length ? through[through.length - 1] : undefined
          const outerVariable = outer && variableOf(outer.place.file, outer.place.token)
          const variables = [outerVariable, variable].filter((v) => v !== undefined).map((v, n) => (n ? words(v).toLowerCase() : words(v)))
          const name = found.from ? words(found.from.name) : variables.join(' ') || type
          devices.push({
            name: ports.length > 1 && !found.from ? `${name} (${'AB'[i]})` : name,
            type,
            port: kind.port,
            number: found.value,
            bus: busArg ? (bus === undefined ? undefined : String(bus.value)) : '',
            owner,
            at: whole(outer?.place ?? place),
            places: [...places, { file: place.file, token: range[0] }]
          })
        })
      }
    }
  }
  return devices
}

/** Where the expression that ends before the dot at `dot` starts. */
export function receiverStart(file: JavaFile, dot: number): number {
  let i = dot
  for (;;) {
    let k = i - 1
    while (k > 0 && file.match[k] >= 0 && file.match[k] < k) k = file.match[k] - 1
    // A parenthesis on its own, not the arguments of a call
    if (file.tokens[k]?.kind !== 'id') return k + 1
    if (file.tokens[k - 1]?.text === 'new') return k - 1
    if (file.tokens[k - 1]?.text !== '.') return k
    i = k - 1
  }
}

function readControls(project: Project): Pick<RobotMap, 'controllers' | 'bindings'> {
  const controllers: Controller[] = []
  for (const cls of project.allClasses()) {
    // The team's own controller class wraps one
    if (isController(cls.name)) continue
    for (const field of cls.fields) {
      if (!isController(field.type)) continue
      const { file } = cls
      const made = field.init && file.tokens[field.init[0]].text === 'new' ? project.madeAt({ file, token: field.init[0] }) : undefined
      const port = made?.args[0] ? project.resolve({ file, token: field.init![0] }, [made.args[0]])[0]?.result[0]?.value : undefined
      controllers.push({ name: field.name, type: field.type, port: typeof port === 'number' ? port : undefined, at: locate(file, [field.at, field.at + 1]) })
    }
  }

  const bindings: Binding[] = []
  for (const [method, events] of Object.entries(EVENTS)) {
    for (const { place, args } of project.calls(method)) {
      const { file } = place
      if (args.length !== 1 || file.tokens[place.token - 1]?.text !== '.') continue
      const start = receiverStart(file, place.token - 1)
      // `button.onTrue(a).onFalse(b)`: the trigger is what comes before the first of them
      let end = place.token - 1
      for (let i = start; i < end; i++) {
        if (file.match[i] > i) i = file.match[i]
        else if (file.tokens[i].text === '.' && Object.hasOwn(EVENTS, file.tokens[i + 1].text)) end = i
      }
      let type = project.typeOf(file.tokens[start].text, { file, token: start })
      let from = start
      while (!isController(type) && file.tokens[from + 1]?.text === '.' && from + 2 < end && file.tokens[from + 3]?.text !== '(') {
        const cls = type ? project.findClass(type, file) : undefined
        from += 2
        type = project.field(file.tokens[from].text, cls)?.type
      }
      const onController = isController(type) && from + 2 < end
      const trigger = sourceOf(file, onController ? [from + 2, end] : [start, end]).replace(/\.and\((?:\w+\.)*(\w+)\(\)\)/g, (_, other: string) => ` with ${words(other).toLowerCase()}`)
      const button = /^\w+(?=\(\))/.exec(trigger)?.[0]
      bindings.push({
        controller: onController ? file.tokens[from].text : undefined,
        trigger: short(onController && button ? words(button) + trigger.slice(button.length + 2) : trigger),
        event: events[onController ? 0 : 1],
        command: short(sourceOf(file, args[0]).replace(/^new /, '')),
        at: locate(file, [place.token, place.token + 1]),
        place
      })
    }
  }
  const order = new Map(project.files.map((f, i) => [f, i]))
  bindings.sort((a, b) => order.get(a.place.file)! - order.get(b.place.file)! || a.place.token - b.place.token)
  return { controllers, bindings }
}

function readMechanisms(project: Project): Mechanism[] {
  const defaults = project.calls('setDefaultCommand').filter((c) => c.args.length === 1)
  return project
    .allClasses()
    .filter((cls) => project.isA(cls, MECHANISM_TYPES))
    .map((cls) => {
      const own = defaults.find(({ place }) => {
        const { tokens } = place.file
        if (tokens[place.token - 1]?.text !== '.') return project.classAt(place) === cls
        return tokens[place.token - 2].kind === 'id' && typeAt(place) === cls.name
      })
      return {
        name: cls.name,
        commands: cls.members.filter((m) => returnsCommand(m.returns) && !m.modifiers.includes('private')).map((m) => ({ name: m.name, at: locate(cls.file, [m.at, m.at + 1]) })),
        defaultCommand: own && { text: short(sourceOf(own.place.file, own.args[0]).replace(/^new /, '')), at: locate(own.place.file, [own.place.token, own.place.token + 1]) },
        at: locate(cls.file, [cls.at, cls.at + 1])
      }
    })

  // `drive.setDefaultCommand` and `robot.drive.setDefaultCommand`
  function typeAt(place: Place): string | undefined {
    const { file } = place
    const last = place.token - 2
    if (file.tokens[last - 1]?.text !== '.') return project.typeOf(file.tokens[last].text, place)
    const outer = project.typeOf(file.tokens[last - 2].text, place)
    return project.field(file.tokens[last].text, outer ? project.findClass(outer, file) : undefined)?.type
  }
}

export const returnsCommand = (type: string): boolean => /^(Command|\w+Command|\w+CommandGroup|ParallelGroup|SequentialGroup)$/.test(type)

/** Two ways through overloaded constructors, from one call to one `new`. */
function sameCall(a: Device, b: Device): boolean {
  const same = (x: Place | undefined, y: Place | undefined) => x?.file === y?.file && x?.token === y?.token
  // The last place is the port's own
  return same(a.places[0], b.places[0]) && same(a.places.at(-2), b.places.at(-2))
}

export function readRobotMap(project: Project): RobotMap {
  const devices: Device[] = []
  // A device that is made in one of two branches is one device
  for (const device of readDevices(project)) {
    if (!devices.some((d) => d.type === device.type && d.number === device.number && d.bus === device.bus && d.port === device.port && d.number !== undefined && (sameCall(d, device) || exclusive(d.places, device.places)))) devices.push(device)
  }
  return { devices, mechanisms: readMechanisms(project), ...readControls(project) }
}

/** A device's port in words. */
export function portText(device: Device): string {
  if (device.number === undefined) return `${device.port} ${device.written ?? '?'}`
  if (device.port === 'expansion hub') return `expansion hub ${device.bus || '?'}, port ${device.number}`
  return `${device.port} ${device.number}${device.port === 'CAN' && device.bus ? ` on ${device.bus}` : ''}`
}

/** The lowest CAN ID that no device on the bus uses, for the next one. */
export function freeId(devices: Device[], bus: string): number {
  const used = new Set(devices.filter((d) => d.port === 'CAN' && d.bus === bus).map((d) => d.number))
  let id = 1
  while (used.has(id)) id++
  return id
}

