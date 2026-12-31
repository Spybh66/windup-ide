import type * as vscode from 'vscode'
import { SIM_HOST_GLOBAL, type SimHost } from '@frc-dev-wasm/runtime'
import { ALL_TESTS, addSample, decodeStruct, gitKey, halKey, parseTestResults, type Evidence, type Lesson, type Step, type TestResult } from '@frc-dev-wasm/learn'

// Gathers what a step's checks look at: project files, the build state, the program's output, NetworkTables
// values over time and HAL device state.

const globals = window as unknown as Record<string, unknown>
const simHost = () => globals[SIM_HOST_GLOBAL] as SimHost | undefined
const ntTopics = () => (globals.frcDevWasmNt4 as { getTopics(): Array<{ name: string; type: string; value?: unknown }> } | undefined)?.getTopics() ?? []

// Output of the build and the robot program since the simulation last started
const MAX_CONSOLE = 200_000
let consoleText = ''

/** Called with everything written to the WPILib terminal. */
export function recordOutput(text: string): void {
  consoleText = (consoleText + text).slice(-MAX_CONSOLE)
}

/** The recorded output, for the development bridge. */
export const outputText = (): string => consoleText

const SAMPLE_MS = 100
const MAX_VALUES = 3000

/** Samples the NetworkTables topics a lesson's checks name, with time counted from when the robot was enabled. */
export function recordLesson(lesson: Lesson): { samples(): NonNullable<Evidence['nt']>; seen(): NonNullable<Evidence['halSeen']>; dispose(): void } {
  const topics = new Set(lesson.steps.flatMap((step) => (step.checks ?? []).flatMap((check) => (check.type === 'nt' ? [check.topic] : []))))
  let samples: NonNullable<Evidence['nt']> = {}
  const watched = lesson.steps.flatMap((step) => (step.checks ?? []).flatMap((check) => (check.type === 'hal' && check.sinceEnable ? [check] : [])))
  let seen: NonNullable<Evidence['halSeen']> = {}
  let enabledAt: number | undefined
  let status: string | undefined
  const timer = setInterval(() => {
    // The host appears when the first simulation starts, so its status is read here, not subscribed to
    const now = simHost()?.status()
    if (now === 'starting' && status !== 'starting') consoleText = ''
    status = now
    const devices = simHost()?.snapshot() ?? []
    const enabled = devices.find((device) => device.type === 'DriverStation')?.data['>enabled'] === true
    if (!enabled) return void (enabledAt = undefined)
    if (enabledAt === undefined) {
      enabledAt = performance.now()
      samples = {}
      seen = {}
    }
    // Only a change is kept, so a long run stays small
    for (const check of watched) {
      const value = devices.find((d) => d.type === check.device && d.device === check.id)?.data[check.key]
      const list = (seen[halKey(check)] ??= [])
      if (value !== undefined && list[list.length - 1] !== value && list.length < MAX_VALUES) list.push(value)
    }
    if (topics.size === 0) return
    const t = (performance.now() - enabledAt) / 1000
    for (const topic of ntTopics()) {
      if (!topics.has(topic.name) || topic.value === undefined) continue
      // A struct that cannot be read has no fields, which the check reports
      const value = topic.value instanceof Uint8Array ? (decodeStruct(topic.type, topic.value) ?? {}) : topic.value
      addSample((samples[topic.name] ??= []), { t, value })
    }
  }, SAMPLE_MS)
  return {
    samples: () => samples,
    seen: () => seen,
    dispose: () => clearInterval(timer)
  }
}

/**
 * The file of a lesson path in the open project. Lessons name files as the current WPILib template lays them out
 * (src/main/java/first/robot/Robot.java). A project from another season keeps its code in another package, so a
 * path that is missing falls back to the one Java source file of the same name.
 */
export async function projectFile(api: typeof vscode, file: string): Promise<vscode.Uri | undefined> {
  const folder = api.workspace.workspaceFolders?.[0]
  if (!folder) return undefined
  const exact = api.Uri.joinPath(folder.uri, file)
  try {
    await api.workspace.fs.stat(exact)
    return exact
  } catch {
    const name = file.slice(file.lastIndexOf('/') + 1)
    const found = await api.workspace.findFiles(new api.RelativePattern(folder, `src/main/java/**/${name}`), null, 2)
    return found.length === 1 ? found[0] : exact
  }
}

/** What the checks need from the IDE's build tools. */
export interface LearnHost {
  /** Builds the open project. Resolves to true when the build succeeded. */
  build(): Promise<boolean>
  /** Builds, then runs the tests that match, or all of them, and passes on what the run prints. Resolves to true when every one passed. */
  test(tests: string[] | undefined, write: (text: string) => void): Promise<boolean>
  /** Builds and starts the simulation without asking which extensions to run. */
  simulate(): Promise<boolean>
  /** Runs a git command in the open project. Undefined when git could not run. */
  git(args: string[]): Promise<{ code: number; out: string } | undefined>
  /** Shows AdvantageScope beside the editor in use, with a layout. */
  showLayout(layout: object): Promise<void>
}

/** The first error of the last build, as the Problems view has it. javac reports the errors of a file in order. */
function firstError(api: typeof vscode): NonNullable<Evidence['build']>['error'] {
  for (const [uri, diagnostics] of api.languages.getDiagnostics()) {
    const error = diagnostics.find((diagnostic) => diagnostic.source === 'javac' && diagnostic.severity === api.DiagnosticSeverity.Error)
    if (error) return { file: uri.path.slice(uri.path.lastIndexOf('/') + 1), line: error.range.start.line + 1, message: error.message.replace(/\s+/g, ' ') }
  }
  return undefined
}

export async function gather(
  api: typeof vscode,
  host: LearnHost,
  step: Step,
  nt: NonNullable<Evidence['nt']>,
  halSeen: NonNullable<Evidence['halSeen']> = {}
): Promise<Evidence> {
  const checks = step.checks ?? []
  const evidence: Evidence = { console: consoleText || undefined, nt, hal: simHost()?.snapshot(), halSeen }

  // Checks read what is on disk, so unsaved edits are saved first
  await api.workspace.saveAll(false)
  const files: Record<string, string> = {}
  for (const check of checks) {
    if (check.type !== 'source') continue
    const uri = await projectFile(api, check.file)
    try {
      if (uri) files[check.file] = new TextDecoder().decode(await api.workspace.fs.readFile(uri))
    } catch {
      // A missing file is reported by the check
    }
  }
  evidence.files = files

  for (const check of checks) {
    if (check.type !== 'git') continue
    const result = await host.git(check.args)
    if (result?.code === 0) (evidence.git ??= {})[gitKey(check)] = result.out
  }

  // A real build: the Java language server is off unless the user turns it on, so its errors cannot stand in
  if (checks.some((check) => check.type === 'compiles')) {
    const ok = await host.build().catch(() => false)
    evidence.build = { ok, error: ok ? undefined : firstError(api) }
  }

  const junit = checks.flatMap((check) => (check.type === 'junit' ? [check] : []))
  if (junit.length) {
    const results: Record<string, TestResult[]> = {}
    evidence.junit = { passed: [], failed: [], results }
    for (const check of junit) {
      const name = check.test ?? ALL_TESTS
      let output = ''
      const ok = await host.test(check.test ? [check.test] : undefined, (text) => (output += text)).catch(() => false)
      evidence.junit[ok ? 'passed' : 'failed'].push(name)
      results[name] = parseTestResults(output)
    }
  }
  return evidence
}
