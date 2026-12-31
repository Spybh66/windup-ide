// Mistakes that compile and then go wrong on a robot. Each rule stays quiet when it is not sure: a wrong warning teaches
// a team to ignore the right ones.
import { exclusive } from './branches.ts'
import { type JavaClass, type JavaFile, type Member, type Range } from './java.ts'
import { canKind, locate, MECHANISM_TYPES, portText, receiverStart, returnsCommand, type Device, type Location, type RobotMap } from './map.ts'
import type { Place, Project } from './project.ts'

export interface Warning {
  /** Names the rule. */
  code: 'same-port' | 'can-id' | 'blocks-the-loop' | 'endless-loop' | 'new-every-loop' | 'command-not-run' | 'no-requirement' | 'no-scheduler'
  message: string
  at: Location
}

const ROBOT_TYPES = new Set(['TimedRobot', 'TimesliceRobot', 'LoggedRobot', 'OpModeRobot', 'OpMode', 'PeriodicOpMode'])
const COMMAND_TYPES = new Set(['Command', 'CommandBase'])
const LOOP_TYPES = new Set([...ROBOT_TYPES, ...MECHANISM_TYPES, ...COMMAND_TYPES])
const PERIODIC = /^(periodic|execute|isFinished|\w+Periodic)$/
// WPILib's highest device number, as in its CAN addresses
const MAX_CAN_ID = 62
const FACTORIES = new Set(['run', 'startEnd', 'runEnd', 'startRun'])
const LASTING = new Set(['RunCommand', 'StartEndCommand', 'FunctionalCommand'])

export function robotWarnings(project: Project, map: RobotMap): Warning[] {
  return [...ports(map), ...loops(project), ...commands(project), ...scheduler(project, map)].sort((a, b) => a.at.path.localeCompare(b.at.path) || a.at.start - b.at.start)
}

/** The devices that share a port with one that is made in the same run of the program. */
export function sharedPorts(devices: Device[]): [Device, Device][] {
  const key = (d: Device) => `${d.port}|${d.bus}|${d.number}|${d.port === 'CAN' || d.port === 'expansion hub' ? canKind(d.type) : ''}`
  const known = devices.filter((d) => d.number !== undefined && d.bus !== undefined)
  return known.flatMap((a, i) => known.slice(i + 1).flatMap((b): [Device, Device][] => (key(a) === key(b) && !exclusive(a.places, b.places) ? [[a, b]] : [])))
}

function ports({ devices }: RobotMap): Warning[] {
  const shared = sharedPorts(devices).flatMap(([a, b]) =>
    [[a, b], [b, a]].map(([one, other]): Warning => ({
      code: 'same-port',
      message: `${one.name} and ${other.name} (${other.owner}) both use ${portText(one)}. ${one.port === 'CAN' ? 'Only one device of a kind can have an ID: give one of them another, in Phoenix Tuner X or the REV Hardware Client and here.' : 'The program stops when it makes the second one.'}`,
      at: one.at
    }))
  )
  const range = devices
    .filter((d) => d.port === 'CAN' && d.number !== undefined && (d.number < 0 || d.number > MAX_CAN_ID))
    .map((d): Warning => ({ code: 'can-id', message: `CAN IDs go from 0 to ${MAX_CAN_ID}, so ${d.name} cannot be ${d.number}.`, at: d.at }))
  return [...shared, ...range]
}

const name = (file: JavaFile, i: number): string => file.tokens[i]?.text ?? ''
const isCall = (file: JavaFile, i: number): boolean => file.tokens[i]?.kind === 'id' && name(file, i + 1) === '(' && name(file, i - 1) !== 'new'

/** The names of the lambda whose body holds a token, innermost first, with the call or `new` it is an argument of. */
function* lambdasAround({ file, token }: Place, member: Member): Generator<{ params: string[]; call: string; body: Range }> {
  for (let i = token - 1; member.body && i >= member.body[0]; i--) {
    if (name(file, i) !== '->') continue
    const open = i + 1
    let end = open
    if (name(file, open) === '{') end = file.match[open]
    else while (end < file.tokens.length && ![',', ';', ')', '}'].includes(name(file, end))) end = file.match[end] > end ? file.match[end] + 1 : end + 1
    if (token > end || token < open) continue
    const before = name(file, i - 1) === ')' ? file.match[i - 1] : i - 1
    const params = file.tokens.slice(before, i).filter((t) => t.kind === 'id').map((t) => t.text)
    // Back to the bracket of the call that the lambda is given to
    let k = before - 1
    while (k > 0 && name(file, k) !== '(' && name(file, k) !== ';' && name(file, k) !== '{') k = file.match[k] >= 0 && file.match[k] < k ? file.match[k] - 1 : k - 1
    yield { params, call: name(file, k) === '(' ? name(file, k - 1) : name(file, i - 1) && name(file, before - 1), body: [open, end] }
  }
}

function loops(project: Project): Warning[] {
  const warnings: Warning[] = []
  for (const file of project.files) {
    file.tokens.forEach((t, i) => {
      if (t.kind !== 'id') return
      const place = { file, token: i }
      const waits = (t.text === 'sleep' && name(file, i - 2) === 'Thread') || (t.text === 'delay' && name(file, i - 2) === 'Timer')
      if (!waits && t.text !== 'while' && t.text !== 'new') return
      const cls = project.classAt(place)
      const member = project.memberAt(place)
      if (!cls || !member || !project.isA(cls, LOOP_TYPES)) return
      const around = [...lambdasAround(place, member)]
      if (around.some((l) => /Thread|Notifier|Executor|submit|runAsync|supplyAsync/.test(l.call)) || insideThread(project, place, member)) return
      const looping = PERIODIC.test(member.name)

      if (waits && isCall(file, i)) {
        // Before the robot starts, a wait holds up nothing that moves
        if (!around.length && (member.constructor_ || member.name === 'robotInit')) return
        warnings.push({
          code: 'blocks-the-loop',
          message: `This stops the whole robot while it waits: driving, every other command and the safety checks. ${around.some((l) => l.params.length === 1) ? 'In a command, use its own wait, as in coroutine.wait(Seconds.of(1)).' : 'Use a command with a wait in it, or look at a Timer each time around.'}`,
          at: locate(file, [i - 2, i + 1])
        })
      } else if (t.text === 'while' && name(file, i + 1) === '(') {
        const condition: Range = [i + 2, file.match[i + 1]]
        if (condition[1] < 0) return
        const isDo = name(file, i - 1) === '}' && name(file, file.match[i - 1] - 1) === 'do'
        const start = isDo ? file.match[i - 1] : condition[1] + 1
        if (name(file, start) === ';' && !isDo) return
        const body: Range = [start, isDo ? i : name(file, start) === '{' ? file.match[start] : statementEnd(file, start)]
        const used = (range: Range, test: (text: string) => boolean) => file.tokens.slice(range[0], range[1]).some((x) => x.kind === 'id' && test(x.text))
        // A lambda with one parameter given to a command factory of the 2027 commands is a coroutine
        const coroutine = around.find((l) => l.params.length === 1 && /^(run|requiring|noRequirements|executing)$/.test(l.call))
        if (coroutine) {
          const [c] = coroutine.params
          if (!used(body, (x) => x === c) && !used(condition, (x) => x === c) && !used(body, (x) => ['return', 'break'].includes(x) || x === 'throw')) {
            warnings.push({ code: 'endless-loop', message: `This loop never gives the rest of the robot a turn, so the program freezes while it runs. Call ${c === '_' ? 'yield() on the coroutine' : `${c}.yield()`} inside it.`, at: locate(file, [i, i + 1]) })
          }
          return
        }
        if (!looping || around.length) return
        const forever = condition[1] === condition[0] + 1 && name(file, condition[0]) === 'true' && !used(body, (x) => ['return', 'break', 'throw'].includes(x))
        // The robot moves only between two rounds of the main loop, and simulated sensors change only then
        const sensor = used(condition, (x) => /^(get\w*(Position|Distance|Angle|Velocity|Heading|Rotation\w*|Yaw)|atSetpoint|atGoal|hasElapsed)$/.test(x))
        if (forever || sensor) warnings.push({ code: 'endless-loop', message: `${member.name}() already runs again and again, and nothing else on the robot runs until this loop ends. Use an if here, and let the next time around check again.`, at: locate(file, [i, i + 1]) })
      } else if (t.text === 'new' && looping && !around.length) {
        const made = project.madeAt(place)
        const target = made && project.findClass(made.type, file)
        const isDevice = made && !target && /^(TalonFXS?|Spark(Max|Flex)|(WPI_)?(TalonSRX|VictorSPX)|CANcoder|Pigeon2|PWM(?!MotorController)\w+(?<!Sim)|DigitalInput|Encoder|Servo)$/.test(made.type)
        if (made && (isDevice || project.isA(target, MECHANISM_TYPES))) warnings.push({ code: 'new-every-loop', message: `${member.name}() runs many times a second, and this makes a new ${made.type} each time. Make it once, in a field.`, at: locate(file, [i, made.end + 1]) })
      }
    })
  }
  return warnings
}

function statementEnd(file: JavaFile, i: number): number {
  while (i < file.tokens.length && file.tokens[i].text !== ';' && file.tokens[i].text !== '}') i = file.match[i] > i ? file.match[i] + 1 : i + 1
  return i
}

/** Whether a token is in a class body given to `new Thread() { ... }`. */
function insideThread(project: Project, { file, token }: Place, member: Member): boolean {
  for (let i = token - 1; member.body && i >= member.body[0]; i--) {
    if (name(file, i) !== 'new') continue
    const made = project.madeAt({ file, token: i })
    if (made && /Thread|Runnable|Callable/.test(made.type) && name(file, made.end + 1) === '{' && file.match[made.end + 1] > token) return true
  }
  return false
}

function commands(project: Project): Warning[] {
  const warnings: Warning[] = []
  const mechanisms = project.allClasses().filter((c) => project.isA(c, MECHANISM_TYPES))
  const mechanismOf = (variable: string, place: Place): JavaClass | undefined => {
    const type = project.typeOf(variable, place)
    return type ? mechanisms.find((m) => m.name === type) : undefined
  }

  // `intake.collect();` makes a command and throws it away
  for (const cls of mechanisms) {
    const methods = [...new Set(cls.members.filter((m) => returnsCommand(m.returns)).map((m) => m.name))]
    for (const method of methods) {
      if (cls.members.some((m) => m.name === method && !returnsCommand(m.returns))) continue
      for (const { place } of project.calls(method)) {
        const { file, token } = place
        const own = project.classAt(place) === cls
        const start = name(file, token - 1) === '.' ? receiverStart(file, token - 1) : token
        const receiver = name(file, token - 1) === '.' && token - 2 === start ? name(file, start) : undefined
        const target = receiver !== undefined ? (receiver === 'this' ? own : mechanismOf(receiver, place) === cls) : own && start === token
        const statement = [';', '{', '}'].includes(name(file, start - 1)) && name(file, file.match[token + 1] + 1) === ';'
        if (!target || !statement || !project.memberAt(place)) continue
        warnings.push({ code: 'command-not-run', message: `This makes the ${method} command and does not run it. Bind it to a button, make it a default command, or schedule it.`, at: locate(file, [start, file.match[token + 1] + 1]) })
      }
    }
  }

  // A command that keeps moving a mechanism without saying so can run beside another one that does the same
  const uses = (file: JavaFile, args: Range[]): string | undefined => {
    for (const [start, end] of args) {
      for (let i = start; i < end; i++) if (file.tokens[i].kind === 'id' && name(file, i + 1) === '.' && name(file, i - 1) !== '.' && !/^(get|is|at|has)[A-Z]?/.test(name(file, i + 2)) && isCall(file, i + 2) && mechanismOf(name(file, i), { file, token: i })) return name(file, i)
    }
    return undefined
  }
  const check = (file: JavaFile, args: Range[], at: Range) => {
    // Requirements come after the lambdas: a plain name, or a set of them
    const lambda = (r: Range) => file.tokens.slice(r[0], r[1]).some((t) => t.text === '->' || t.text === '::')
    const required = args.some((r) => !lambda(r))
    const variable = required ? undefined : uses(file, args.filter(lambda))
    if (variable) warnings.push({ code: 'no-requirement', message: `This command uses ${variable} and does not say so, so another command can use it at the same time and the two fight. Add ${variable} as the last argument.`, at: locate(file, at) })
  }
  for (const factory of FACTORIES) {
    for (const { place, args } of project.calls(factory)) {
      if (name(place.file, place.token - 1) === '.' && name(place.file, place.token - 2) === 'Commands') check(place.file, args, [place.token - 2, place.token + 1])
    }
  }
  for (const type of LASTING) for (const { place, args } of project.creations(type)) if (!project.findClass(type, place.file)) check(place.file, args, [place.token, place.token + 2])

  for (const cls of project.allClasses()) {
    // One that only starts something, such as a slower drive mode, may leave its mechanism to others on purpose
    if (!cls.supers.includes('Command') || !cls.members.some((m) => m.name === 'execute')) continue
    const text = cls.file.tokens.slice(cls.body[0], cls.body[1])
    if (text.some((t) => /^(addRequirements|getRequirements|requirements|setRequirements)$/.test(t.text))) continue
    const constructor = cls.members.find((m) => m.constructor_ && m.params.some((p) => mechanisms.some((c) => c.name === p.type)))
    const param = constructor?.params.find((p) => mechanisms.some((c) => c.name === p.type))
    if (constructor && param && actsOn(cls, param.type)) warnings.push({ code: 'no-requirement', message: `${cls.name} uses ${param.type} and does not say so, so another command can use it at the same time and the two fight. Call addRequirements(${param.name}) in the constructor.`, at: locate(cls.file, [constructor.at, constructor.at + 1]) })
  }
  return warnings

  /** Whether a command class calls something on its mechanism that is not a question. */
  function actsOn(cls: JavaClass, type: string): boolean {
    const fields = cls.fields.filter((f) => f.type === type).map((f) => f.name)
    const { file } = cls
    for (let i = cls.body[0]; i < cls.body[1]; i++) if (fields.includes(name(file, i)) && name(file, i + 1) === '.' && isCall(file, i + 2) && !/^(get|is|at|has)[A-Z]/.test(name(file, i + 2))) return true
    return false
  }
}

function scheduler(project: Project, map: RobotMap): Warning[] {
  const first = map.bindings[0]
  // Without the class of the robot this is a part of a program
  const robot = project.allClasses().find((c) => c.name === 'Robot' && project.isA(c, ROBOT_TYPES))
  if (!first || !robot) return []
  const runs = project.calls('run').some(({ place, args }) => {
    const { file, token } = place
    if (args.length || name(file, token - 1) !== '.') return false
    const start = receiverStart(file, token - 1)
    const text = file.tokens.slice(start, token - 1).map((t) => t.text)
    return text.some((x) => x === 'CommandScheduler' || x === 'Scheduler') || /Scheduler$/.test(project.typeOf(text[0], { file, token: start }) ?? '')
  })
  if (runs) return []
  const call = robot.file.imports.concat(first.place.file.imports).some((i) => i.includes('command3')) ? 'Scheduler.getDefault().run()' : 'CommandScheduler.getInstance().run()'
  const periodic = robot.members.find((m) => m.name === 'robotPeriodic')
  return [{ code: 'no-scheduler', message: `Buttons are bound to commands and nothing runs them. Call ${call} in robotPeriodic().`, at: locate(robot.file, periodic ? [periodic.at, periodic.at + 1] : [robot.at, robot.at + 1]) }]
}
