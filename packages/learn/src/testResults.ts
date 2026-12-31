// Reads the results of a unit test run from its output, which follows Gradle's console
// (packages/java/junit/test/expected.txt).

export interface TestResult {
  /** As Gradle names it: the class, then the display names below it, for example `ArmTest > raises()`. */
  name: string
  state: 'passed' | 'failed' | 'skipped'
  /** Why a failed test failed, in the words of the assertion. */
  message?: string
}

// eslint-disable-next-line no-control-regex
const COLORS = /\u001b\[[0-9;]*m/g
const RESULT = /^(\S.* > .+) (PASSED|FAILED|SKIPPED)$/
// Below a failed test: the exception and its place at four spaces, its message at eight
const MESSAGE = /^ {8}(\S.*)$/

/** The result of every test in the output of a run, in order. What a test prints is indented, so it cannot pass for a result. */
export function parseTestResults(output: string): TestResult[] {
  const results: TestResult[] = []
  let failed: TestResult | undefined
  for (const line of output.replace(COLORS, '').split(/\r?\n/)) {
    const result = RESULT.exec(line)
    if (result) {
      const entry: TestResult = { name: result[1], state: result[2].toLowerCase() as TestResult['state'] }
      results.push(entry)
      failed = entry.state === 'failed' ? entry : undefined
      continue
    }
    if (!failed) continue
    if (line.trim() === '') failed = undefined
    else failed.message ??= MESSAGE.exec(line)?.[1]
  }
  return results
}
