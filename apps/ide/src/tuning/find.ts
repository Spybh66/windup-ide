// Finds the number in the source that a tunable starts from, and writes a new one in its place.
// No browser or vscode imports, so Node tests can load it.
import { escape, joinedParts } from '../livevalues/sites.ts'
import type { Call, Literal, Project } from '../robotmap/project.ts'

/** A place in the code that makes a tunable number. */
export interface Origin {
  topics: RegExp
  /** True when the whole name is known, and not only a part of it. */
  exact: boolean
  /** The starting value, when it is known. */
  value?: number
  /** Where that value is written, when it is one number in the source. */
  literal?: Literal
  /** True where the code can hold only whole numbers. */
  whole: boolean
}

export type Found = { origin: Origin & { literal: Literal } } | { why: string }

export const ROOT = '/Tunables/'
// WPILib's calls that take a name and a starting value
const ADDS = ['addDouble', 'addFloat', 'addInt', 'addLong']
const WHOLE_ADDS = new Set(['addInt', 'addLong'])
const WHOLE = new Set(['int', 'long', 'short', 'byte', 'Integer', 'Long'])

export function findOrigins(project: Project): Origin[] {
  // A team's own class for a tunable number is recognized by its name, such as LoggedTunableNumber
  const types = new Set<string>()
  for (const file of project.files) for (const m of file.text.matchAll(/\bnew\s+(\w*Tunable\w*)\s*\(/g)) types.add(m[1])
  const makes: Call[] = [...ADDS.flatMap((name) => project.calls(name)), ...[...types].flatMap((type) => project.creations(type))]

  const origins: Origin[] = []
  for (const make of makes) {
    const { place, args } = make
    if (args.length < 2) continue
    const parts = joinedParts(place.file, args[0])
    for (const { result, through } of project.resolve(place, [...parts, args[1]])) {
      const names = result.slice(0, -1).map((r) => r?.value)
      const start = result.at(-1)
      if (!names.some((n) => typeof n === 'string' && n.length > 1) || typeof start?.value === 'string') continue
      const pattern = names.map((n) => (n === undefined ? '.+' : escape(String(n)))).join('')
      origins.push({
        // The class may put a table of its own in front, as "Tuning/"
        topics: new RegExp(`^${ROOT}(?:.+/)?${pattern}$`),
        exact: !names.includes(undefined),
        value: start?.value,
        literal: start?.literal,
        whole: WHOLE.has(start?.from?.type ?? '') || (start?.literal !== undefined && holdsWhole(project, start.literal, make, through))
      })
    }
  }
  return origins
}

/** Whether a number is written where Java takes only a whole one: a variable's value, or an argument of a call. */
function holdsWhole(project: Project, { path, start }: Literal, make: Call, through: Call[]): boolean {
  const file = project.files.find((f) => f.path === path)
  if (!file) return false
  const token = file.tokens.findIndex((t) => t.at === start)
  if (file.tokens[token - 1]?.text === '=') return WHOLE.has(file.tokens[token - 3]?.text)
  for (const [i, { place, args }] of [make, ...through].entries()) {
    const index = place.file === file ? args.findIndex(([from, to]) => from <= token && token < to) : -1
    if (index < 0) continue
    if (i > 0) return WHOLE.has(project.memberAt((i === 1 ? make : through[i - 2]).place)?.params[index]?.type ?? '')
    const name = file.tokens[place.token].text
    if (WHOLE_ADDS.has(name)) return true
    // creations() gives the place of `new`
    const made = name === 'new' ? project.findClass(project.madeAt(place)?.type ?? '', file) : undefined
    const fits = made?.members.filter((m) => m.constructor_ && m.params.length === args.length) ?? []
    return fits.length > 0 && fits.every((m) => WHOLE.has(m.params[index].type))
  }
  return false
}

/** The number in the source for a topic that started at a value. Says why when it is not certain. */
export function originOf(origins: Origin[], topic: string, started: number): Found {
  const named = origins.filter((o) => o.topics.test(topic))
  const exact = named.filter((o) => o.exact)
  const candidates = exact.length ? exact : named
  if (!candidates.length) return { why: 'The line that makes this number was not found in the code.' }
  // A float holds fewer digits than the source
  const near = (value: number) => Math.abs(value - started) <= Math.abs(started) * 1e-6
  const same = candidates.filter((o): o is Origin & { literal: Literal } => o.literal !== undefined && o.value !== undefined && near(o.value))
  const places = new Set(same.map((o) => `${o.literal.path}:${o.literal.start}`))
  if (places.size === 1) return { origin: same[0] }
  if (places.size > 1) return { why: 'More than one number in the code fits this one, so change it by hand.' }
  if (candidates.some((o) => o.value !== undefined && o.literal && !near(o.value))) return { why: 'The code now has another number than the program started with. Start the simulation again.' }
  return { why: 'The code does not write this number out, so there is no place to save it.' }
}

/** A number as Java source, in the style of the one it replaces. Undefined when that place cannot hold it. */
export function javaNumber(value: number, old: string, whole: boolean): string | undefined {
  if (!Number.isFinite(value)) return undefined
  const suffix = /^-?0x/i.test(old) ? '' : (/[lLfFdD]$/.exec(old)?.[0] ?? '')
  if ((whole || /[lL]/.test(suffix)) && !Number.isInteger(value)) return undefined
  let text = String(value)
  if (/[.eE]/.test(old) && Number.isInteger(value) && !text.includes('e')) text += '.0'
  return text + suffix
}

/** The ends and the step of a slider for a number that started at a value and is now at another. */
export function sliderRange(started: number, now: number, whole: boolean): { min: number; max: number; step: number } {
  const size = Math.max(Math.abs(started) * 2, Math.abs(now)) || 1
  // Up to 1, 2 or 5 and zeros, so the steps are round numbers
  const ten = 10 ** Math.floor(Math.log10(size))
  const end = Number((([1, 2, 5, 10].find((n) => n * ten >= size * (1 - 1e-9)) ?? 10) * ten).toPrecision(1))
  const step = Number((end / 200).toPrecision(1))
  const negative = started < 0 || now < 0
  const positive = started > 0 || now > 0 || !negative
  return { min: negative ? -end : 0, max: positive ? end : 0, step: whole ? Math.max(1, Math.round(step)) : step }
}
