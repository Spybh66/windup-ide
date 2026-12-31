import { compare, isRightAnswer, type Check } from './lesson.ts'
import { heldFor, type Sample } from './samples.ts'
import type { TestResult } from './testResults.ts'

// What the IDE collected for a check run. Each part is optional: a check whose evidence is missing fails with a
// message that says what to do, it does not throw.
export interface Evidence {
  /** Result of the last build of the project. */
  build?: { ok: boolean; /** An error of a failed build: its place, and what the compiler said. */ error?: { file: string; line: number; message: string } }
  /**
   * Which test runs passed and failed, by the check's `test`, or `ALL_TESTS` for a check without one. `results`
   * holds the result of every test of a run.
   */
  junit?: { passed: string[]; failed: string[]; results?: Record<string, TestResult[]> }
  /** Project files by path, as text. */
  files?: Record<string, string>
  /** Everything the robot program printed. */
  console?: string
  /** What each git command of the checks printed, by `gitKey`. A command that failed is missing. */
  git?: Record<string, string>
  /** NetworkTables samples by topic. A struct value is an object of its fields (`decodeStruct`). */
  nt?: Record<string, Sample[]>
  /** HAL device state, as the sim host's snapshot gives it. */
  hal?: Array<{ type: string; device: string; data: Record<string, unknown> }>
  /** The different values a HAL value has had since the robot was enabled, by `halKey`. */
  halSeen?: Record<string, unknown[]>
  /** The choice the learner made or the text they typed, by question. */
  answers?: Record<string, number | string>
}

/** The name of a run of every test of the project, in `Evidence.junit`. */
export const ALL_TESTS = 'the project tests'

/** Names the git command of a check, for `Evidence.git`. */
export const gitKey = (check: { args: string[] }): string => check.args.join(' ')

/** Names one value of one HAL device, for `Evidence.halSeen`. */
export function halKey(check: { device: string; id: string; key: string }): string {
  return `${check.device}/${check.id}/${check.key}`
}

export interface CheckResult {
  passed: boolean
  /** One plain sentence for the learner. */
  message: string
  /** The tests behind a `junit` result. */
  tests?: TestResult[]
}

const pass = (message: string): CheckResult => ({ passed: true, message })
const fail = (message: string): CheckResult => ({ passed: false, message })

/** The result of a check, in the lesson's own words when the check has a label. */
export function evaluate(check: Check, evidence: Evidence): CheckResult {
  const result = measure(check, evidence)
  if (!check.label) return result
  if (result.passed) return { ...result, message: `${check.label[0].toUpperCase()}${check.label.slice(1)}.` }
  // A message that says what to do first ("Run the simulation") stays as it is
  return /^(Not reached|.* does not have|.* still has)/.test(result.message) ? fail(`Not yet: ${check.label}.`) : result
}

function measure(check: Check, evidence: Evidence): CheckResult {
  switch (check.type) {
    case 'compiles':
      if (!evidence.build) return fail('Build the project to check this step.')
      if (evidence.build.ok) return pass('The project builds.')
      if (!evidence.build.error) return fail('The project does not build yet. Read the first error in the terminal.')
      const { file, line, message } = evidence.build.error
      return fail(`The project does not build yet. ${file}, line ${line}: ${message}`)
    case 'junit': {
      if (!evidence.junit) return fail('Run the tests to check this step.')
      const { passed, failed } = evidence.junit
      const tests = evidence.junit.results?.[check.test ?? ALL_TESTS]
      const withTests = (result: CheckResult): CheckResult => (tests?.length ? { ...result, tests } : result)
      if (tests?.length === 0) {
        if (passed.includes(check.test ?? ALL_TESTS)) return fail('The project has no tests yet.')
        // The code or the tests do not build, or no test has the name
        return fail(`${check.test ? `Test ${check.test}` : 'The tests'} did not run. Read the first error in the terminal.`)
      }
      if (check.test) {
        if (passed.includes(check.test)) return withTests(pass(`Test ${check.test} passes.`))
        return withTests(fail(failed.includes(check.test) ? `Test ${check.test} fails.` : `Test ${check.test} did not run.`))
      }
      const broken = tests?.filter((test) => test.state === 'failed').length ?? failed.length
      if (broken) return withTests(fail(`${broken} test${broken === 1 ? ' fails' : 's fail'}.`))
      if (failed.length) return withTests(fail('The test run failed. Read the terminal.'))
      return passed.length ? withTests(pass('All tests pass.')) : fail('No tests ran.')
    }
    case 'answer': {
      const typed = String(evidence.answers?.[check.question] ?? '').trim()
      if (!typed) return fail(`Type an answer first: ${check.question}`)
      return isRightAnswer(check, typed) ? pass(check.why ?? `Right: \`${check.answer}\``) : fail(`Not the right answer: ${typed}`)
    }
    case 'source': {
      const text = evidence.files?.[check.file]
      if (text === undefined) return fail(`${check.file} does not exist.`)
      const found = check.contains !== undefined ? text.includes(check.contains) : new RegExp(check.matches!).test(text)
      const wanted = !check.absent
      const what = check.contains ?? 'the expected code'
      if (found === wanted) return pass(wanted ? `${check.file} has ${what}.` : `${check.file} no longer has ${what}.`)
      return fail(wanted ? `${check.file} does not have ${what} yet.` : `${check.file} still has ${what}.`)
    }
    case 'console':
      if (evidence.console === undefined) return fail('Run the simulation to check this step.')
      return evidence.console.includes(check.contains) ? pass(`The program printed "${check.contains}".`) : fail(`The program has not printed "${check.contains}".`)
    case 'git': {
      const text = evidence.git?.[gitKey(check)]
      // git log also fails in a repository without a commit
      if (text === undefined) return fail(check.args[0] === 'log' ? 'This project has no commit yet.' : 'This project is not a Git repository yet. Run git init in the terminal.')
      const found = new RegExp(check.matches, 'm').test(text)
      return found === !check.absent ? pass(`git ${gitKey(check)} shows it.`) : fail(`Not reached: git ${gitKey(check)} does not show it.`)
    }
    case 'question': {
      const chosen = evidence.answers?.[check.question] as number | undefined
      if (chosen === undefined) return fail(`Choose an answer first: ${check.question}`)
      return chosen === check.answer ? pass(check.why ?? `Right: ${check.choices[check.answer]}`) : fail(`Not the right answer: ${check.choices[chosen]}`)
    }
    case 'nt': {
      const samples = evidence.nt?.[check.topic]
      if (!samples?.length) return fail(`The robot has not published ${check.topic}. Run the simulation and enable the robot.`)
      const { field, index, latest, forSeconds } = check
      const fieldOf = (value: unknown) => (value as Record<string, unknown> | null)?.[field!]
      if (field !== undefined && samples.every((s) => fieldOf(s.value) === undefined)) return fail(`${check.topic} has no field ${field}. Check that the code logs the type this step asks for.`)
      const inTime = check.withinSeconds === undefined ? samples : samples.filter((s) => s.t <= check.withinSeconds!)
      const pick = (value: unknown) => (field !== undefined ? fieldOf(value) : index === undefined ? value : Array.isArray(value) ? value[index] : undefined)
      const matches = (value: unknown) => compare(pick(value), check.op, check.value)
      const place = field !== undefined ? `.${field}` : index === undefined ? '' : `[${index}]`
      const goal = `${check.topic}${place} ${check.op} ${String(check.value)}${forSeconds === undefined ? '' : ` for ${forSeconds} s`}${latest ? ' at the end' : ''}`
      // Holding for no time at all is reaching the value at one sample
      if (heldFor(inTime, forSeconds ?? 0, matches, latest)) return pass(`Reached ${goal}.`)
      return fail(check.withinSeconds === undefined ? `Not reached yet: ${goal}.` : `Not reached within ${check.withinSeconds} s of enabling: ${goal}.`)
    }
    case 'hal': {
      const device = evidence.hal?.find((d) => d.type === check.device && d.device === check.id)
      const name = `${check.device} ${check.id}`.trim()
      if (!evidence.hal?.length) return fail('The simulation is not running. Select Simulate first.')
      if (!device) return fail(`${name} is not in use. Check that the code creates it.`)
      const goal = `${name} ${check.key} ${check.op} ${String(check.value)}`
      const values = check.sinceEnable ? [...(evidence.halSeen?.[halKey(check)] ?? []), device.data[check.key]] : [device.data[check.key]]
      return values.some((value) => compare(value, check.op, check.value)) ? pass(`Reached ${goal}.`) : fail(`Not reached yet: ${goal}.`)
    }
  }
}
