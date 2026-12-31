import { STRUCT_FIELDS } from './structs.ts'

// The lesson format. A lesson is plain data (written as YAML, loaded as an object) so it can be checked at build
// time and run by the engine without any browser or editor code.

/** What a check means to the learner, shown in place of the check's own wording: "the motor is turning forward". */
export type Labelled = { label?: string }

export type Check = Labelled &
  (
  | { type: 'compiles' }
  | { type: 'junit'; test?: string }
  | { type: 'source'; file: string; contains?: string; matches?: string; absent?: boolean }
  | { type: 'console'; contains: string }
  // The output of a git command that only reads, such as `git log --oneline`. `^` and `$` match at each line
  | { type: 'git'; args: string[]; matches: string; absent?: boolean }
  // Asked in the lesson view. `answer` is the place of the right choice in the list, from 0. `why` is shown once it is chosen
  | { type: 'question'; question: string; choices: string[]; answer: number; why?: string }
  // A question with a text box. `matches` is a regular expression for the whole answer, for more spellings than `answer`
  | { type: 'answer'; question: string; answer: string; matches?: string; why?: string }
  // Passes when the value was reached at any moment since the robot was enabled, which `sinceEnable` says out loud.
  // `latest` looks only at the newest sample. `forSeconds` wants the value to hold that long without a break.
  | {
      type: 'nt'
      topic: string
      op: Comparison
      value: number | boolean | string
      /** An item of an array topic. */
      index?: number
      /** A field of a struct topic, for example x of a Pose2d. */
      field?: string
      withinSeconds?: number
      sinceEnable?: true
      latest?: boolean
      forSeconds?: number
    }
  // `sinceEnable` passes when the value was reached at any moment since the robot was enabled, not only right now
  | { type: 'hal'; device: string; id: string; key: string; op: Comparison; value: number | boolean | string; sinceEnable?: boolean }
  )

export type Comparison = '==' | '!=' | '>' | '>=' | '<' | '<='
const COMPARISONS: Comparison[] = ['==', '!=', '>', '>=', '<', '<=']

/** The git commands a check may run: none of them can change the project. */
const GIT_READS = [['status'], ['log', '--oneline'], ['diff'], ['branch'], ['branch', '--show-current'], ['remote', '-v']]

export type StepAction =
  | { type: 'open'; file: string; line?: number }
  | { type: 'insert'; file: string; after: string; text: string }
  // Copies a file from the lesson's starter folder into the project, unless the project already has it
  | { type: 'add'; file: string; from: string }
  | { type: 'simulate' }
  | { type: 'enable'; mode: 'teleop' | 'autonomous' }
  // Turns on keyboard driving, so the keyboard stands in for a gamepad
  | { type: 'keyboard' }
  // Puts fuel on the simulated field
  | { type: 'fuel' }
  // Opens AdvantageScope with a layout file of the track, named without .json
  | { type: 'layout'; name: string }

export interface Step {
  id: string
  title: string
  /** Markdown file of the step text, relative to the lesson folder. */
  text: string
  hints?: string[]
  actions?: StepAction[]
  checks?: Check[]
}

export interface Lesson {
  id: string
  title: string
  version: number
  prerequisites?: string[]
  /** The WPILib template the lesson's project starts from, for example Timed Robot. */
  template?: string
  layout?: string
  /**
   * Project files as they stand when the lesson starts, kept under the lesson's checkpoint folder.
   * A learner who skipped the earlier lessons can start from them.
   */
  checkpoint?: string[]
  /**
   * The lesson starts from its own checkpoint and not from where the lesson before it ended, for example a program
   * with a bug in it. Its answer is its solution folder, which is offered once every hint has been read.
   */
  standalone?: boolean
  steps: Step[]
}

const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/
const isObject = (value: unknown): value is Record<string, unknown> => value !== null && typeof value === 'object' && !Array.isArray(value)
const isText = (value: unknown): value is string => typeof value === 'string' && value.trim() !== ''
// Lesson files name project files. A path that leaves the project is refused.
const isProjectPath = (value: unknown): value is string => isText(value) && !value.startsWith('/') && !value.split(/[\\/]/).includes('..')

function checkProblems(check: unknown, where: string): string[] {
  if (!isObject(check)) return [`${where}: must be an object`]
  const problems: string[] = []
  const need = (ok: boolean, message: string) => void (ok || problems.push(`${where}: ${message}`))
  const scalar = (value: unknown) => ['number', 'boolean', 'string'].includes(typeof value)
  need(check.label === undefined || isText(check.label), 'label must be text')
  switch (check.type) {
    case 'compiles':
      break
    case 'junit':
      need(check.test === undefined || isText(check.test), 'test must be text')
      break
    case 'source':
      need(isProjectPath(check.file), 'file must be a path inside the project')
      need(isText(check.contains) !== isText(check.matches), 'needs exactly one of contains and matches')
      if (isText(check.matches)) {
        try {
          new RegExp(check.matches)
        } catch {
          problems.push(`${where}: matches is not a valid pattern`)
        }
      }
      break
    case 'git':
      need(GIT_READS.some((args) => JSON.stringify(args) === JSON.stringify(check.args)), `args must be one of ${GIT_READS.map((args) => args.join(' ')).join(', ')}`)
      need(isText(check.label), 'needs a label')
      need(isText(check.matches), 'matches must be a pattern')
      try {
        new RegExp(String(check.matches), 'm')
      } catch {
        problems.push(`${where}: matches is not a valid pattern`)
      }
      break
    case 'console':
      need(isText(check.contains), 'contains must be text')
      break
    case 'question': {
      const choices = Array.isArray(check.choices) ? check.choices : []
      need(isText(check.question), 'question must be text')
      need(choices.length >= 2 && choices.every(isText) && new Set(choices).size === choices.length, 'choices must be a list of at least two different texts')
      need(Number.isInteger(check.answer) && (check.answer as number) >= 0 && (check.answer as number) < choices.length, 'answer must be the place of a choice, counted from 0')
      need(check.why === undefined || isText(check.why), 'why must be text')
      need(check.label === undefined, 'a question has no label, use why')
      break
    }
    case 'answer':
      need(isText(check.question), 'question must be text')
      need(isText(check.answer), 'answer must be text')
      need(check.why === undefined || isText(check.why), 'why must be text')
      need(check.label === undefined, 'a question has no label, use why')
      if (check.matches !== undefined) {
        let right = false
        try {
          right = isText(check.matches) && typeof check.answer === 'string' && isRightAnswer(check as { answer: string; matches: string }, check.answer)
        } catch {
          // Not a regular expression
        }
        need(right, 'matches must be a regular expression that the answer matches')
      }
      break
    case 'nt':
      need(isText(check.topic) && check.topic.startsWith('/'), 'topic must start with /')
      need(COMPARISONS.includes(check.op as Comparison), `op must be one of ${COMPARISONS.join(' ')}`)
      need(scalar(check.value), 'value must be a number, a boolean or text')
      need(check.index === undefined || (Number.isInteger(check.index) && (check.index as number) >= 0), 'index must be a whole number')
      need(check.field === undefined || STRUCT_FIELDS.includes(check.field as string), `field must be one of ${STRUCT_FIELDS.join(' ')}`)
      need(check.field === undefined || check.index === undefined, 'needs at most one of index and field')
      need(check.sinceEnable === undefined || check.sinceEnable === true, 'sinceEnable can only be true, use latest to look at the newest value')
      need(check.latest === undefined || typeof check.latest === 'boolean', 'latest must be true or false')
      need(!check.latest || (check.sinceEnable === undefined && check.withinSeconds === undefined), 'latest cannot be used with sinceEnable or withinSeconds')
      need(check.forSeconds === undefined || (typeof check.forSeconds === 'number' && check.forSeconds > 0), 'forSeconds must be above 0')
      need(check.withinSeconds === undefined || (typeof check.withinSeconds === 'number' && check.withinSeconds > 0), 'withinSeconds must be above 0')
      break
    case 'hal':
      need(isText(check.device), 'device must be text, for example PWM')
      need(typeof check.id === 'string', 'id must be text, for example "0"')
      need(isText(check.key), 'key must be text, for example <speed')
      need(COMPARISONS.includes(check.op as Comparison), `op must be one of ${COMPARISONS.join(' ')}`)
      need(scalar(check.value), 'value must be a number, a boolean or text')
      need(check.sinceEnable === undefined || typeof check.sinceEnable === 'boolean', 'sinceEnable must be true or false')
      break
    default:
      problems.push(`${where}: unknown check type ${String(check.type)}`)
  }
  return problems
}

function actionProblems(action: unknown, where: string): string[] {
  if (!isObject(action)) return [`${where}: must be an object`]
  switch (action.type) {
    case 'open':
      return isProjectPath(action.file) ? [] : [`${where}: file must be a path inside the project`]
    case 'insert':
      return [
        ...(isProjectPath(action.file) ? [] : [`${where}: file must be a path inside the project`]),
        ...(isText(action.after) ? [] : [`${where}: after must be text`]),
        ...(typeof action.text === 'string' ? [] : [`${where}: text must be text`])
      ]
    case 'add':
      return [
        ...(isProjectPath(action.file) ? [] : [`${where}: file must be a path inside the project`]),
        ...(isText(action.from) && /^starter\/[\w.-]+(\/[\w.-]+)*$/.test(action.from) && !action.from.includes('..') ? [] : [`${where}: from must name a file in the lesson's starter folder`])
      ]
    case 'simulate':
    case 'keyboard':
    case 'fuel':
      return []
    case 'enable':
      return action.mode === 'teleop' || action.mode === 'autonomous' ? [] : [`${where}: mode must be teleop or autonomous`]
    case 'layout':
      return isText(action.name) && ID.test(action.name) ? [] : [`${where}: name must be lower case words joined by hyphens`]
    default:
      return [`${where}: unknown action type ${String(action.type)}`]
  }
}

/** Every problem of a lesson object, as sentences that name the place. An empty list means it is valid. */
export function lessonProblems(lesson: unknown): string[] {
  if (!isObject(lesson)) return ['lesson: must be an object']
  const problems: string[] = []
  if (!isText(lesson.id) || !ID.test(lesson.id)) problems.push('id: must be lower case words joined by hyphens')
  if (!isText(lesson.title)) problems.push('title: must be text')
  if (!Number.isInteger(lesson.version) || (lesson.version as number) < 1) problems.push('version: must be a whole number from 1')
  if (lesson.checkpoint !== undefined && !(Array.isArray(lesson.checkpoint) && lesson.checkpoint.length > 0 && lesson.checkpoint.every(isProjectPath))) problems.push('checkpoint: must be a list of paths inside the project')
  if (lesson.standalone !== undefined && typeof lesson.standalone !== 'boolean') problems.push('standalone: must be true or false')
  if (lesson.standalone === true && lesson.checkpoint === undefined) problems.push('standalone: needs a checkpoint, the code the lesson starts from')
  if (lesson.prerequisites !== undefined && !(Array.isArray(lesson.prerequisites) && lesson.prerequisites.every(isText))) problems.push('prerequisites: must be a list of lesson ids')
  if (lesson.template !== undefined && !isText(lesson.template)) problems.push('template: must be text')
  if (!Array.isArray(lesson.steps) || lesson.steps.length === 0) return [...problems, 'steps: needs at least one step']

  const seen = new Set<string>()
  lesson.steps.forEach((step: unknown, index: number) => {
    const where = `steps[${index}]`
    if (!isObject(step)) return void problems.push(`${where}: must be an object`)
    if (!isText(step.id) || !ID.test(step.id)) problems.push(`${where}.id: must be lower case words joined by hyphens`)
    else if (seen.has(step.id)) problems.push(`${where}.id: ${step.id} is used twice`)
    else seen.add(step.id)
    if (!isText(step.title)) problems.push(`${where}.title: must be text`)
    if (!isProjectPath(step.text) || !step.text.endsWith('.md')) problems.push(`${where}.text: must name a Markdown file in the lesson folder`)
    if (step.hints !== undefined && !(Array.isArray(step.hints) && step.hints.every(isText))) problems.push(`${where}.hints: must be a list of text`)
    for (const [list, check] of [
      ['actions', actionProblems],
      ['checks', checkProblems]
    ] as const) {
      const items = step[list]
      if (items === undefined) continue
      if (!Array.isArray(items)) problems.push(`${where}.${list}: must be a list`)
      else items.forEach((item, i) => problems.push(...check(item, `${where}.${list}[${i}]`)))
    }
    // Answers are kept by the question's text
    const questions = (Array.isArray(step.checks) ? step.checks : []).flatMap((item) => (isObject(item) && (item.type === 'question' || item.type === 'answer') ? [item.question] : []))
    if (new Set(questions).size < questions.length) problems.push(`${where}.checks: asks the same question twice`)
  })
  return problems
}

/** Whether what a learner typed answers a question. Spaces around it do not count. */
export function isRightAnswer(check: { answer: string; matches?: string }, typed: string): boolean {
  return check.matches === undefined ? typed.trim() === check.answer : new RegExp(`^(?:${check.matches})$`).test(typed.trim())
}

export function compare(actual: unknown, op: Comparison, expected: number | boolean | string): boolean {
  if (op === '==') return actual === expected
  if (op === '!=') return actual !== expected
  if (typeof actual !== 'number' || typeof expected !== 'number') return false
  return op === '>' ? actual > expected : op === '>=' ? actual >= expected : op === '<' ? actual < expected : actual <= expected
}
