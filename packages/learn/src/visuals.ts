// The visuals a lesson step can hold. In the Markdown of a step a visual is a fenced block:
//
//   ```visual field-relative
//   description: What it shows, in words.
//   heading: 90
//   ```
//
// This file knows their names and options, so a lesson can be checked without a browser. The IDE draws them.

type Rule =
  | { type: 'number'; min: number; max: number }
  | { type: 'one of'; of: readonly string[] }
  /** A video in the lesson's media folder. */
  | { type: 'video' }
  /** A line that can be given several times: a name, seconds, and what happens, with commas between. */
  | { type: 'steps'; least: number; most: number }

const CORNERS = ['front-left', 'front-right', 'back-left', 'back-right'] as const
const CORNER_PARTS = ['wheel', 'drive-motor', 'steer-motor', 'encoder'] as const
/** The parts of the 3D KitBot, by the names a lesson uses. */
export const KITBOT_PARTS = [
  'launcher',
  'intake',
  'feeder',
  'launcher-motor',
  'feeder-motor',
  'hopper',
  'frame',
  'gyro',
  ...CORNERS.flatMap((corner) => CORNER_PARTS.map((part) => `${corner}-${part}` as const))
] as const
export type KitbotPart = (typeof KITBOT_PARTS)[number]

/** Every visual with the options it takes. All options may be left out, except steps and files. */
const RULES = {
  'field-relative': { heading: { type: 'number', min: -180, max: 180 } },
  'proportional-control': { kp: { type: 'number', min: 0.2, max: 6 } },
  'x-stance': { push: { type: 'number', min: -180, max: 180 } },
  'fuel-path': { show: { type: 'one of', of: ['intake', 'launch', 'eject'] } },
  video: { file: { type: 'video' } },
  'live-robot': {},
  'robot-3d': { part: { type: 'one of', of: KITBOT_PARTS } },
  'live-rollers': {},
  'command-timeline': { step: { type: 'steps', least: 2, most: 8 } }
} satisfies Record<string, Record<string, Rule>>

export type VisualName = keyof typeof RULES

/** The parts that a word in the text can point at, for the visuals that have any. */
export const VISUAL_PARTS: Partial<Record<VisualName, readonly string[]>> = {
  'robot-3d': KITBOT_PARTS,
  'fuel-path': ['launcher', 'intake', 'feeder'],
  'live-rollers': ['launcher', 'intake', 'feeder']
}
export const VISUALS: Record<string, Record<string, Rule>> = RULES

export interface TimelineStep {
  name: string
  seconds: number
  does: string
}

export interface Visual {
  name: string
  /** Says what the visual shows to someone who cannot see it. Also its caption. */
  description: string
  numbers: Record<string, number>
  /** The options that are one of several words, or a file. */
  words: Record<string, string>
  steps: TimelineStep[]
}

export interface ParsedVisual {
  visual: Visual
  /** What is wrong with the block, as sentences. The IDE shows only the description when there are any. */
  problems: string[]
  /** The line of the text the block starts on, from 1. */
  line: number
}

/** Lessons load over school networks, and every video is part of the site. */
export const MAX_VIDEO_BYTES = 3_000_000

export const VISUAL_FENCE = /^```visual(?:\s+(.*))?$/

/** Reads one block. `lines` are the lines between the fences. */
export function parseVisual(name: string, lines: string[], line = 1): ParsedVisual {
  const visual: Visual = { name, description: '', numbers: {}, words: {}, steps: [] }
  const problems: string[] = []
  const rules = Object.hasOwn(VISUALS, name) ? VISUALS[name] : undefined
  if (!rules) problems.push(`unknown visual ${name || '(no name)'}, use one of ${Object.keys(VISUALS).join(', ')}`)
  const seen = new Set<string>()
  for (const text of lines) {
    if (!text.trim()) continue
    const [, key, value] = /^\s*([a-z][\w-]*)\s*:\s*(.*?)\s*$/i.exec(text) ?? []
    if (!key || !value) {
      problems.push(`"${text.trim()}" is not an option, write name: value`)
      continue
    }
    const rule = rules && Object.hasOwn(rules, key) ? rules[key] : undefined
    if (seen.has(key) && rule?.type !== 'steps') problems.push(`${key} is given twice`)
    seen.add(key)
    if (key === 'description') visual.description = value
    else if (!rule) {
      if (rules) problems.push(`${name} has no option ${key}`)
    } else if (rule.type === 'number') {
      const number = Number(value)
      if (!(number >= rule.min && number <= rule.max)) problems.push(`${key} must be a number from ${rule.min} to ${rule.max}`)
      else visual.numbers[key] = number
    } else if (rule.type === 'one of') {
      if (!rule.of.includes(value)) problems.push(`${key} must be one of ${rule.of.join(', ')}`)
      else visual.words[key] = value
    } else if (rule.type === 'video') {
      if (!/^media\/[\w-]+\.(webm|mp4)$/.test(value)) problems.push(`${key} must be a .webm or .mp4 file in the lesson's media folder, such as media/launch.webm`)
      else visual.words[key] = value
    } else {
      const [step, seconds, ...does] = value.split(',').map((part) => part.trim())
      if (!step || !(Number(seconds) > 0 && Number(seconds) <= 60) || !does.join('')) problems.push(`${key} must be a name, seconds from 0 to 60, and what happens, with commas between`)
      else visual.steps.push({ name: step, seconds: Number(seconds), does: does.join(', ') })
    }
  }
  if (!visual.description) problems.push('needs a description, for a learner who cannot see it')
  for (const [key, rule] of Object.entries(rules ?? {})) {
    if (rule.type === 'video' && !seen.has(key)) problems.push(`needs a ${key}`)
    if (rule.type === 'steps' && !(visual.steps.length >= rule.least && visual.steps.length <= rule.most)) problems.push(`needs ${rule.least} to ${rule.most} lines with ${key}`)
  }
  return { visual, problems, line }
}

/** Every fenced block of a step's Markdown, with the line it starts on. */
export function fences(source: string): { fence: string; lines: string[]; line: number }[] {
  const lines = source.replace(/\r\n?/g, '\n').split('\n')
  const found: { fence: string; lines: string[]; line: number }[] = []
  for (let i = 0; i < lines.length; i++) {
    if (!lines[i].startsWith('```')) continue
    const start = i
    for (i++; i < lines.length && !lines[i].startsWith('```'); ) i++
    found.push({ fence: lines[start], lines: lines.slice(start + 1, i), line: start + 1 })
  }
  return found
}

/** Every visual of a step's Markdown, in the order renderMarkdown numbers them. */
export function parseVisuals(source: string): ParsedVisual[] {
  return fences(source).flatMap(({ fence, lines, line }) => {
    const visual = VISUAL_FENCE.exec(fence)
    return visual ? [parseVisual((visual[1] ?? '').trim(), lines, line)] : []
  })
}

/** The files of the lesson folder that a step's visuals show. */
export function visualFiles(source: string): string[] {
  return parseVisuals(source).flatMap(({ visual }) => (visual.name === 'video' && visual.words.file ? [visual.words.file] : []))
}
