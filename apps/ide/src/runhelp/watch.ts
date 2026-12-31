// Reads what a running robot program prints, and finds the team's own code in it: the line that caused an exception,
// and the method that makes the loop slow. No browser or vscode imports, so Node tests can load it.
import { parseJava, type JavaFile, type Member } from '../robotmap/java.ts'
import { explainException } from './explain.ts'

export interface Frame {
  /** The file as Java's packages place it: `first/robot/Robot.java`. */
  path: string
  method: string
  line: number
}

export interface Finding {
  kind: 'crash' | 'exception' | 'slow'
  /** Under src/main/java. Undefined when none of the project's code is involved. */
  path?: string
  line?: number
  message: string
}

const FRAME = /^\s+at (?:[\w.$-]*(?:@[\w.-]+)?\/)*([\w.$]+)\.([\w$<>]+)\(([\w$]+\.java):(\d+)\)/
const HEADER = /^(.*?Unhandled exception(?: instantiating robot \S+)?:? |Exception in thread "[^"]*" |Caused by: )?((?:[a-z_]\w*\.)+[A-Z][\w$]*)(?:: (.*))?$/
const EPOCH = /^(?:Warning at \S*Tracer\S*\(Tracer\.java:\d+\): )?\t(.+): (\d+\.\d+)s$/
const MAX_MESSAGE_LINES = 12
// Of a line that has not ended. A program can print for hours without a line break
const MAX_OPEN_LINE = 10_000
// The first loops are slow while Java warms up, and a busy computer makes one slow now and then. WPILib reports slow
// loops at most once a second
const SLOW_REPORTS = 3
const SLOW_WITHIN_MS = 10_000
const MAX_EXCEPTIONS = 5

/** The exception that a line announces. Without a word before it, only a name that says it is one counts. */
function parseHeader(line: string): { lead: string; type: string; message: string } | undefined {
  const match = HEADER.exec(line)
  if (!match || (!match[1] && !/(?:Exception|Error)$/.test(match[2]))) return undefined
  return { lead: match[1] ?? '', type: match[2], message: match[3] ?? '' }
}

/** The place in a stack trace line, or undefined for a line without one. */
export function parseFrame(text: string): Frame | undefined {
  const match = FRAME.exec(text)
  if (!match) return undefined
  const [, cls, method, file, line] = match
  const pkg = cls.split('.').slice(0, -1)
  return { path: [...pkg, file].join('/'), method, line: Number(line) }
}

/** The project files a terminal line may name, in a stack trace or as a path, with the part of the line to click. */
export function sourceLinks(text: string): Array<{ path: string; line: number; start: number; length: number }> {
  const links = [...text.matchAll(/(?<![\w/.])(src\/(?:main|test)\/java\/[\w$/.-]+\.java):(\d+)/g)].map((m) => ({ path: m[1], line: Number(m[2]), start: m.index, length: m[0].length }))
  const frame = parseFrame(text)
  if (frame) {
    const start = text.lastIndexOf('(') + 1
    for (const root of ['src/main/java', 'src/test/java']) links.push({ path: `${root}/${frame.path}`, line: frame.line, start, length: text.lastIndexOf(')') - start })
  }
  return links
}

function describeMethod(method: string): string {
  if (method === '<init>') return 'the constructor'
  if (method === '<clinit>') return 'the static fields'
  const lambda = /^lambda\$(.+)\$\d+$/.exec(method)?.[1]
  if (lambda) return lambda === 'new' ? 'a lambda in the constructor' : lambda === 'static' ? 'a lambda in the static fields' : `a lambda in ${lambda}()`
  return `${method}()`
}

interface Trace {
  crash: boolean
  type: string
  message: string
  frames: Frame[]
  previous?: Frame[]
  /** The project's own lines from before the cause was named. */
  outer: Frame[]
  /** In the part of an allocation error that says where the port was made first. */
  inPrevious: boolean
}

export class RunWatch {
  private readonly sources: Record<string, string>
  private rest = ''
  private trace: Trace | undefined
  private epochs: Array<[name: string, seconds: number]> = []
  private readonly slow = new Map<string, number[]>()
  private readonly now: () => number
  private readonly told = new Set<string>()
  private exceptions = 0
  private crash: Finding | undefined
  private parsed: JavaFile[] | undefined

  /** `sources` are the project's Java files by their path under src/main/java. */
  constructor(sources: Record<string, string>, now = () => performance.now()) {
    this.sources = sources
    this.now = now
  }

  /** Takes the next output and returns what it shows. A crash is kept for `end`, after the last of its messages. */
  add(text: string): Finding[] {
    const lines = (this.rest + text).split(/\r?\n/)
    this.rest = lines.pop()!.slice(0, MAX_OPEN_LINE)
    return lines.flatMap((line) => this.line(line))
  }

  /** Call once when the program has ended. */
  end(): Finding[] {
    const found = [...this.add('\n'), ...this.finishTrace()]
    if (this.crash) found.push(this.crash)
    this.crash = undefined
    return found
  }

  private line(line: string): Finding[] {
    const found = this.traceLine(line)
    const epoch = EPOCH.exec(line)
    if (epoch && (this.epochs.length || line.startsWith('Warning'))) this.epochs.push([epoch[1], Number(epoch[2])])
    else if (this.epochs.length) found.push(...this.finishEpochs())
    return found
  }

  private traceLine(line: string): Finding[] {
    const trace = this.trace
    const header = parseHeader(line)
    if (trace) {
      if (/^\s+at /.test(line)) {
        const place = parseFrame(line)
        if (place) trace.frames.push(place)
        return []
      }
      if (line === 'Location of the previous allocation:') {
        trace.inPrevious = true
        return []
      }
      if (line === 'Location of the current allocation:') {
        trace.previous = trace.frames
        trace.frames = []
        trace.inPrevious = false
        return []
      }
      if (trace.inPrevious || /^\s+\.\.\. \d+ (?:more|common)|^Location: |^Call Stack:$/.test(line)) return []
      if (header?.lead === 'Caused by: ') {
        // The cause is where it went wrong. Its trace leaves out the lines it shares with the first one
        Object.assign(trace, { type: header.type, message: header.message, outer: trace.frames.filter((f) => this.isOwn(f)), frames: [], previous: undefined })
        return []
      }
      if (trace.frames.length === 0 && !header) {
        trace.message += `\n${line}`
        if (trace.message.split('\n').length > MAX_MESSAGE_LINES) this.trace = undefined
        return []
      }
    }
    const found = this.finishTrace()
    if (header) this.trace = { crash: header.lead.includes('Unhandled exception'), type: header.type, message: header.message, frames: [], outer: [], inPrevious: false }
    return found
  }

  private isOwn(frame: Frame): boolean {
    return frame.path in this.sources
  }

  private finishTrace(): Finding[] {
    const trace = this.trace
    this.trace = undefined
    if (!trace?.frames.length) return []
    const place = trace.frames.find((f) => this.isOwn(f)) ?? trace.outer[0]
    const help = explainException(trace.type, trace.message)
    const key = `${trace.type} ${place?.path}:${place?.line}`
    if (this.told.has(key) || (!place && !trace.crash)) return []
    this.told.add(key)
    const before = trace.previous?.find((f) => this.isOwn(f))
    const message = [
      `${trace.type.replace(/^.*\./, '')}${place ? ` in ${describeMethod(place.method)}` : ''}.`,
      help ?? trace.message.split('\n')[0],
      before && `It was made first at src/main/java/${before.path}:${before.line}.`
    ]
      .filter(Boolean)
      .join(' ')
    const finding: Finding = { kind: trace.crash ? 'crash' : 'exception', path: place?.path, line: place?.line, message }
    if (trace.crash) {
      this.crash ??= finding
      return []
    }
    return ++this.exceptions > MAX_EXCEPTIONS ? [] : [finding]
  }

  private finishEpochs(): Finding[] {
    const [name, seconds] = this.epochs.reduce((a, b) => (b[1] > a[1] ? b : a))
    this.epochs = []
    const reports = [...(this.slow.get(name) ?? []), this.now()].slice(-SLOW_REPORTS)
    this.slow.set(name, reports)
    if (this.told.has(name) || reports.length < SLOW_REPORTS || reports[SLOW_REPORTS - 1] - reports[0] > SLOW_WITHIN_MS) return []
    // The command scheduler names a subsystem or command, and runs inside robotPeriodic(), which then says nothing new
    const detailed = (n: string) => n.includes('.')
    if (!detailed(name) && [...this.slow.keys()].some((n) => detailed(n) && this.told.has(n))) return []
    this.told.add(name)
    const place = this.placeOf(name)
    return [{ kind: 'slow', ...place, message: `The loop takes too long, and ${name} is the slowest part: ${Math.round(seconds * 1000)} ms the last time. Everything in one loop has to fit in the loop's time, usually 20 ms. Look for waiting, long for loops, and objects made every time. A browser is slower than a robot, so a loop that is only just too long here can be fine there.` }]
  }

  /** Where the method of an epoch such as `Arm.periodic()` or `robotPeriodic()` is. */
  private placeOf(epoch: string): { path?: string; line?: number } {
    const match = /^(?:([\w$]+)\.)?(\w+)\(\)$/.exec(epoch)
    if (!match) return {}
    this.parsed ??= Object.entries(this.sources).map(([path, text]) => parseJava(path, text))
    const [, owner, method] = match
    const found = this.parsed
      .flatMap((file) => file.classes)
      .filter((cls) => (owner ? cls.name === owner : cls.supers.some((s) => s.endsWith('Robot'))))
      .flatMap((cls) => cls.members.filter((m: Member) => m.name === method && m.body))
    // Two classes of the same name, or a method inherited from a library, have no one place
    if (found.length !== 1) return {}
    const { file } = found[0].cls
    return { path: file.path, line: file.text.slice(0, file.tokens[found[0].at].at).split('\n').length }
  }
}
