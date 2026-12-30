import type * as vscode from 'vscode'
import { SIM_HOST_GLOBAL, type SimHost } from '@frc-dev-wasm/runtime'
import type { Evidence, Lesson, Step } from '@frc-dev-wasm/learn'

// Gathers what a step's checks look at: project files, the build state, the program's output, NetworkTables
// values over time and HAL device state.

const globals = window as unknown as Record<string, unknown>
const simHost = () => globals[SIM_HOST_GLOBAL] as SimHost | undefined
const ntTopics = () => (globals.frcDevWasmNt4 as { getTopics(): Array<{ name: string; value?: unknown }> } | undefined)?.getTopics() ?? []

// Output of the build and the robot program since the simulation last started
const MAX_CONSOLE = 200_000
let consoleText = ''

/** Called with everything written to the WPILib terminal. */
export function recordOutput(text: string): void {
  consoleText = (consoleText + text).slice(-MAX_CONSOLE)
}

const SAMPLE_MS = 100
const MAX_SAMPLES = 3000

/** Samples the NetworkTables topics a lesson's checks name, with time counted from when the robot was enabled. */
export function recordLesson(lesson: Lesson): { samples(): NonNullable<Evidence['nt']>; dispose(): void } {
  const topics = new Set(lesson.steps.flatMap((step) => (step.checks ?? []).flatMap((check) => (check.type === 'nt' ? [check.topic] : []))))
  let samples: NonNullable<Evidence['nt']> = {}
  let enabledAt: number | undefined
  let status: string | undefined
  const timer = setInterval(() => {
    // The host appears when the first simulation starts, so its status is read here, not subscribed to
    const now = simHost()?.status()
    if (now === 'starting' && status !== 'starting') consoleText = ''
    status = now
    const enabled = simHost()?.snapshot().find((device) => device.type === 'DriverStation')?.data['>enabled'] === true
    if (!enabled) return void (enabledAt = undefined)
    if (enabledAt === undefined) {
      enabledAt = performance.now()
      samples = {}
    }
    if (topics.size === 0) return
    const t = (performance.now() - enabledAt) / 1000
    for (const topic of ntTopics()) {
      if (!topics.has(topic.name) || topic.value === undefined || topic.value instanceof Uint8Array) continue
      const list = (samples[topic.name] ??= [])
      if (list.length < MAX_SAMPLES) list.push({ t, value: topic.value })
    }
  }, SAMPLE_MS)
  return {
    samples: () => samples,
    dispose: () => clearInterval(timer)
  }
}

/** The file of a lesson path in the open project. */
export function projectFile(api: typeof vscode, file: string): vscode.Uri | undefined {
  const folder = api.workspace.workspaceFolders?.[0]
  return folder && api.Uri.joinPath(folder.uri, file)
}

export async function gather(api: typeof vscode, step: Step, nt: NonNullable<Evidence['nt']>): Promise<Evidence> {
  const checks = step.checks ?? []
  const evidence: Evidence = { console: consoleText || undefined, nt, hal: simHost()?.snapshot() }

  // Checks read what is on disk, so unsaved edits are saved first
  await api.workspace.saveAll(false)
  const files: Record<string, string> = {}
  for (const check of checks) {
    if (check.type !== 'source') continue
    const uri = projectFile(api, check.file)
    try {
      if (uri) files[check.file] = new TextDecoder().decode(await api.workspace.fs.readFile(uri))
    } catch {
      // A missing file is reported by the check
    }
  }
  evidence.files = files

  if (checks.some((check) => check.type === 'compiles')) {
    // The Java language server reports the same errors a build would, without a build's wait
    const folder = api.workspace.workspaceFolders?.[0]?.uri.path ?? ''
    const errors = api.languages
      .getDiagnostics()
      .some(([uri, list]) => uri.path.startsWith(folder) && uri.path.endsWith('.java') && list.some((d) => d.severity === api.DiagnosticSeverity.Error))
    evidence.build = { ok: !errors }
  }
  return evidence
}
