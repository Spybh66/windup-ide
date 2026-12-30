// Words in a step's text that point at a line of code or at a part of a visual. In the text they are `[words][name]`,
// and a fenced block says what each name means:
//
//   ```links
//   volts: code src/main/java/first/robot/subsystems/fuel/Fuel.java launcher.setVolts
//   roller: part launcher
//   ```
import { VISUAL_PARTS, fences, parseVisuals, type VisualName } from './visuals.ts'

export type Link =
  /** The first place in a project file that has a text. */
  | { kind: 'code'; file: string; text: string }
  /** A part of a visual in the same step. */
  | { kind: 'part'; part: string }

export const LINKS_FENCE = /^```links\s*$/
/** Inline code, which comes first so that brackets in it stay as typed, or words and the name they point at. */
export const LINK = /(`[^`]+`)|\[((?:`[^`]+`|[^[\]`])+)\]\[([a-z][\w-]*)\]/gi

/** What the names in a step's text point at, and what is wrong with their blocks. */
export function parseLinks(source: string): { links: Map<string, Link>; problems: string[] } {
  const links = new Map<string, Link>()
  const problems: string[] = []
  for (const { fence, lines, line } of fences(source)) {
    if (!LINKS_FENCE.test(fence)) continue
    lines.forEach((text, i) => {
      if (!text.trim()) return
      const at = `line ${line + i + 1}`
      const [, name, kind, rest] = /^\s*([a-z][\w-]*)\s*:\s*(code|part)\s+(.*?)\s*$/i.exec(text) ?? []
      const [, file, pattern] = /^(\S+)\s+(.+)$/.exec(rest ?? '') ?? []
      if (!name || !rest) problems.push(`${at}: write name: code <file> <text in it>, or name: part <part>`)
      else if (links.has(name)) problems.push(`${at}: the link ${name} is given twice`)
      else if (kind === 'part') links.set(name, { kind, part: rest })
      else if (!pattern || file.startsWith('/') || file.split('/').includes('..')) problems.push(`${at}: a code link needs a file of the project and a text in it`)
      else links.set(name, { kind: 'code', file, text: pattern })
    })
  }
  return { links, problems }
}

/** Where a text first stands in a file. Spaces and line breaks may differ. */
export function findText(source: string, text: string): { start: number; end: number } | undefined {
  const pattern = text
    .trim()
    .split(/\s+/)
    .map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('\\s+')
  const match = pattern ? new RegExp(pattern).exec(source) : null
  return match ? { start: match.index, end: match.index + match[0].length } : undefined
}

/** Every problem in the Markdown of a step, as sentences that name the line. */
export function textProblems(source: string): string[] {
  const visuals = parseVisuals(source)
  const problems = visuals.flatMap((parsed) => parsed.problems.map((problem) => `line ${parsed.line}: ${problem}`))
  const { links, problems: wrong } = parseLinks(source)
  problems.push(...wrong)
  const parts = new Set(visuals.flatMap(({ visual }) => VISUAL_PARTS[visual.name as VisualName] ?? []))
  const used = new Set<string>()
  const prose = source.replace(/\r\n?/g, '\n').replace(/^```.*\n(?:(?!```).*\n)*(?:```.*)?/gm, '')
  for (const [, , , name] of prose.matchAll(LINK)) if (name) used.add(name)
  for (const name of used) if (!links.has(name)) problems.push(`the text points at ${name}, which no links block has`)
  for (const [name, link] of links) {
    if (!used.has(name)) problems.push(`the link ${name} is not used in the text`)
    if (link.kind === 'part' && !parts.has(link.part)) problems.push(`the link ${name} points at the part ${link.part}, which no visual of this step has`)
  }
  return problems
}
