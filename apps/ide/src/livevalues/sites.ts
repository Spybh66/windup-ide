// Finds the lines of a robot project that log a value, and which NetworkTables topics they write.
// No browser or vscode imports, so Node tests can load it.
import type { JavaFile, Range } from '../robotmap/java.ts'
import type { Place, Project } from '../robotmap/project.ts'

export interface Site {
  /** The file's path as the project was read. */
  path: string
  /** Where the logging code ends, as an offset in the file. The value goes at the end of that line. */
  end: number
  /** Matches the full names of the topics the line writes. */
  topics: RegExp
  /** The enum whose value is logged, when the code logs one. */
  states?: States
}

/** An enum in the source, with the place of each of its values as offsets. */
export interface States {
  path: string
  values: Map<string, { start: number; end: number }>
}

const OUTPUTS = '/AdvantageKit/RealOutputs/'
const INPUTS = '/AdvantageKit/'
// The logging calls with the topic's name first: AdvantageKit's and WPILib's own
const CALLS: Array<{ object: string; method: string; root: string }> = [
  { object: 'Logger', method: 'recordOutput', root: OUTPUTS },
  { object: 'Telemetry', method: 'log', root: '/Telemetry/' }
]

export const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** The parts of a text joined with +. */
export function joinedParts({ tokens, match }: JavaFile, range: Range): Range[] {
  const parts: Range[] = []
  let from = range[0]
  for (let i = range[0]; i < range[1]; i++) {
    if (match[i] > i) i = match[i]
    else if (tokens[i].text === '+') {
      parts.push([from, i])
      from = i + 1
    }
  }
  parts.push([from, range[1]])
  return parts
}

/** A pattern for the text an expression gives, or undefined when nothing of it is known. */
function textPattern(project: Project, place: Place, range: Range): string | undefined {
  const whole = project.resolve(place, [range]).map((r) => r.result[0]?.value)
  if (whole.length && whole.every((v) => typeof v === 'string')) return [...new Set(whole)].map((v) => escape(v)).join('|')
  const parts = joinedParts(place.file, range)
  if (parts.length < 2) return undefined
  const known = parts.map((part) => {
    const values = project.resolve(place, [part]).map((r) => r.result[0]?.value)
    return new Set(values).size === 1 && typeof values[0] === 'string' ? values[0] : undefined
  })
  if (!known.some((k) => k !== undefined && k.length > 1)) return undefined
  let pattern = ''
  known.forEach((text, i) => {
    // An unknown part ends where a new level of the name starts. Without that "Volts" would also find "AppliedVolts"
    if (text === undefined) pattern += known[i + 1]?.startsWith('/') || i === known.length - 1 ? '.+' : '.+/'
    else pattern += escape(text)
  })
  return pattern
}

function statesOf(project: Project, type: string, from: JavaFile): States | undefined {
  const cls = project.findClass(type, from)
  if (!cls?.constants?.length) return undefined
  const { tokens, path } = cls.file
  return { path, values: new Map(cls.constants.map(({ name, at }) => [name, { start: tokens[at].at, end: tokens[at].at + name.length }])) }
}

const capital = (name: string) => name[0].toUpperCase() + name.slice(1)

export function findSites(project: Project): Site[] {
  const sites: Site[] = []
  const add = (file: JavaFile, token: number, root: string, names: string | undefined, type?: string) => {
    if (names) sites.push({ path: file.path, end: file.tokens[token].at, topics: new RegExp(`^${escape(root)}/?(?:${names})$`), states: type ? statesOf(project, type, file) : undefined })
  }

  for (const { object, method, root } of CALLS) {
    for (const { place, args } of project.calls(method)) {
      const { file, token } = place
      if (args.length < 2 || file.tokens[token - 1]?.text !== '.' || file.tokens[token - 2]?.text !== object) continue
      // Logger.recordOutput("Arm/State", state), or this.state
      const [start, end] = args[1]
      const own = file.tokens[start].text === 'this' && end - start === 3
      const type = own || end - start === 1 ? project.typeOf(file.tokens[end - 1].text, place) : undefined
      add(file, file.match[token + 1], root, textPattern(project, place, args[0]), type)
    }
  }

  // @AutoLogOutput(key = "Drive/Pose") above a method or a field
  for (const { place, args } of project.calls('AutoLogOutput')) {
    const { file, token } = place
    if (file.tokens[token - 1]?.text !== '@') continue
    const key = args.find(([start]) => file.tokens[start].text === 'key' && file.tokens[start + 1]?.text === '=')
    if (!key) continue
    const text = textPattern(project, place, [key[0] + 2, key[1]])
    // A part in braces is filled in from a field
    const cls = project.classAt(place)
    const [next] = [...(cls?.fields ?? []).map((f) => ({ at: f.at, type: f.type })), ...(cls?.members ?? []).map((m) => ({ at: m.at, type: m.returns }))].filter((m) => m.at > token).sort((a, b) => a.at - b.at)
    add(file, file.match[token + 1], OUTPUTS, text?.replace(/\\\{[^{}]*\\\}/g, '[^/]+'), next?.type)
  }

  // The fields of an inputs object, at their declarations: Logger.processInputs("Fuel/Launcher", launcherInputs)
  const groups = new Map<string, Set<string>>()
  for (const { place, args } of project.calls('processInputs')) {
    const { file } = place
    const [name, inputs] = args
    if (!inputs || inputs[1] - inputs[0] !== 1) continue
    const type = project.typeOf(file.tokens[inputs[0]].text, place)?.replace(/AutoLogged$/, '')
    const names = textPattern(project, place, name)
    if (type && names) groups.set(type, (groups.get(type) ?? new Set()).add(names))
  }
  for (const cls of project.allClasses()) {
    const names = groups.get(cls.name)
    if (!names) continue
    for (const field of cls.fields) add(cls.file, field.at, INPUTS, `(?:${[...names].join('|')})/${escape(capital(field.name))}`, field.type)
  }
  return sites
}
