// The short text a logged value gets at the end of a line. No browser or vscode imports, so Node tests can load it.
import { decodeStruct } from '@frc-dev-wasm/learn'

export interface Topic {
  name: string
  type: string
  value?: unknown
}

const MAX_TEXT = 40
const MAX_ITEMS = 3
const MAX_SHOWN = 4

function number(value: number): string {
  if (Number.isInteger(value) || !Number.isFinite(value)) return String(value)
  // Small numbers keep their first digits, others three decimals. A steady number of decimals keeps the text still
  return Math.abs(value) < 0.001 ? value.toExponential(1) : value.toFixed(3)
}

/** A value in a few words, or undefined for one that cannot be shown. */
export function formatValue(type: string, value: unknown): string | undefined {
  if (typeof value === 'number') return number(value)
  if (typeof value === 'boolean') return String(value)
  if (typeof value === 'string') {
    const line = value.replace(/\s+/g, ' ')
    return `"${line.length > MAX_TEXT ? `${line.slice(0, MAX_TEXT)}...` : line}"`
  }
  if (value instanceof Uint8Array) {
    const fields = decodeStruct(type, value)
    // Degrees are easier to read than radians, and both would be long
    return fields && Object.entries(fields).filter(([name]) => name !== 'radians').map(([name, v]) => `${name} ${number(v)}`).join(', ')
  }
  if (Array.isArray(value)) {
    const items = value.slice(0, MAX_ITEMS).map((v) => formatValue(type, v) ?? '?')
    return `[${items.join(', ')}${value.length > MAX_ITEMS ? `, ... ${value.length} in all` : ''}]`
  }
  return undefined
}

/** The enum values that are current, with the names of what is in each. A name is left out when there is only one. */
export function currentStates(topics: Topic[], since: (topic: Topic) => number): { value: string; text: string }[] {
  const shown = topics.filter((t) => typeof t.value === 'string')
  const labels = shown.length > 1 ? shortNames(shown.map((t) => t.name)) : ['']
  const states = new Map<string, string[]>()
  shown.forEach((t, i) => {
    const text = `${labels[i] ? `${labels[i]} ` : ''}now, for ${Math.floor(since(t))} s`
    states.set(t.value as string, [...(states.get(t.value as string) ?? []), text])
  })
  return [...states].map(([value, texts]) => ({ value, text: texts.join('  |  ') }))
}

/** What tells names apart: `Fuel/Launcher/Volts` and `Fuel/Feeder/Volts` are `Launcher` and `Feeder`. */
function shortNames(names: string[]): string[] {
  const parts = names.map((name) => name.split('/'))
  const shortest = Math.min(...parts.map((p) => p.length))
  const same = (at: (p: string[]) => string) => parts.every((p) => at(p) === at(parts[0]))
  let [start, end] = [0, 0]
  while (start < shortest - 1 && same((p) => p[start])) start++
  while (end < shortest - 1 - start && same((p) => p[p.length - 1 - end])) end++
  return parts.map((p) => p.slice(start, p.length - end).join('/'))
}

/** The text for a line and every value for its hover, or undefined when no topic has a value to show. */
export function describe(topics: Topic[]): { text: string; hover: string[] } | undefined {
  const shown = topics.flatMap((t) => {
    const text = t.value === undefined ? undefined : formatValue(t.type, t.value)
    return text === undefined ? [] : [{ name: t.name, text }]
  })
  if (!shown.length) return undefined
  const labels = shortNames(shown.map((s) => s.name))
  const text = shown.length === 1 ? shown[0].text : shown.slice(0, MAX_SHOWN).map((s, i) => `${labels[i]} ${s.text}`).join('  |  ') + (shown.length > MAX_SHOWN ? `  |  ${shown.length - MAX_SHOWN} more` : '')
  return { text, hover: shown.map((s) => `${s.name}: ${s.text}`) }
}
