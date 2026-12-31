import type * as vscode from 'vscode'
import { registerCustomView, ViewContainerLocation } from '@codingame/monaco-vscode-workbench-service-override/common'
import { SIM_HOST_GLOBAL, type SimHost } from '@frc-dev-wasm/runtime'
import { Project } from '../robotmap/project.ts'
import type { Sources } from '../robotmap/sources.ts'
import { ROOT, findOrigins, javaNumber, originOf, sliderRange, type Found, type Origin } from './find.ts'
import { renderTuningPanel, type Row } from './panel.ts'

// Sliders for the numbers a running program lets a dashboard change, and a button that writes one back into the code.

const VIEW_ID = 'wpilib.tuning.view'
const SHOW_MS = 200
const READ_DELAY_MS = 400

export const TUNING_COMMANDS = [{ command: 'wpilib.tuning.show', title: 'Tuning', category: 'WPILib' }]

interface Topic {
  name: string
  type: string
  properties: Record<string, unknown>
  value?: unknown
}

interface NtServer {
  getTopics(): Topic[]
  publish(name: string, type: string, value: number): void
}

interface Tunable {
  type: string
  value: number
  /** The value in the code: what the program started with, or what was saved since. */
  started: number
  found?: Found
  note?: string
  saved?: boolean
}

export function registerTuning(api: typeof vscode, sources: Sources): void {
  const globals = window as unknown as Record<string, unknown>
  const host = globals[SIM_HOST_GLOBAL] as SimHost | undefined
  const nt = globals.frcDevWasmNt4 as NtServer | undefined
  if (!host || !nt) return

  // The numbers stay after the program ends, so one that worked can still be saved
  const tunables = new Map<string, Tunable>()
  const listeners = new Set<() => void>()
  let origins: Origin[] | undefined
  let reading = false
  let readAt = 0
  let edits = 0

  const changed = () => {
    for (const listener of listeners) listener()
  }
  const whole = (t: Tunable) => t.type === 'int'
  const readOrigins = async () => {
    const before = edits
    const found = findOrigins(new Project(await sources.read()))
    return before === edits ? found : undefined
  }

  function look(): void {
    if (host!.status() === 'running') {
      for (const { name, type, value, properties } of nt!.getTopics()) {
        if (!name.startsWith(ROOT) || typeof value !== 'number' || properties.mutable === false) continue
        const known = tunables.get(name)
        if (known) known.value = value
        else tunables.set(name, { type, value, started: value })
      }
    }
    if (!tunables.size) return
    if (origins) for (const [name, t] of tunables) t.found ??= originOf(origins, name, t.started)
    else if (!reading && performance.now() >= readAt) {
      reading = true
      void readOrigins()
        .then((found) => (origins = found), () => (readAt = performance.now() + 5000))
        .finally(() => (reading = false))
    }
  }

  const forget = () => {
    edits++
    origins = undefined
    readAt = performance.now() + READ_DELAY_MS
    for (const t of tunables.values()) t.found = undefined
  }
  sources.onChange(forget)

  host.onStatus((status) => {
    if (status === 'starting') tunables.clear()
    changed()
  })
  setInterval(() => {
    // The first values have to be seen even while the panel is closed: they tell which number in the code is which
    look()
    if (listeners.size) changed()
  }, SHOW_MS)

  const placeOf = async (path: string, offset: number) => {
    const document = await api.workspace.openTextDocument(api.Uri.parse(path))
    return { document, position: document.positionAt(offset) }
  }

  async function save(name: string): Promise<void> {
    const tunable = tunables.get(name)
    if (!tunable) return
    const { value } = tunable
    const found = originOf(findOrigins(new Project(await sources.read({ fresh: true }))), name, tunable.started)
    if ('why' in found) {
      tunable.note = found.why
      return
    }
    const { literal } = found.origin
    const { document, position } = await placeOf(literal.path, literal.start)
    const range = new api.Range(position, document.positionAt(literal.end))
    const text = javaNumber(value, document.getText(range), found.origin.whole)
    if (text === undefined) {
      tunable.note = 'This place in the code holds only whole numbers.'
      return
    }
    // Other unsaved work in the file is left for its author to save
    const hadEdits = document.isDirty
    const edit = new api.WorkspaceEdit()
    edit.replace(document.uri, range, text)
    if (!(await api.workspace.applyEdit(edit))) {
      tunable.note = 'The file could not be changed.'
      return
    }
    tunable.started = value
    tunable.saved = true
    tunable.note = hadEdits ? 'The file has other unsaved changes, so save it yourself.' : undefined
    if (!hadEdits) await document.save()
  }

  registerCustomView({
    id: VIEW_ID,
    name: 'Tuning',
    location: ViewContainerLocation.Panel,
    renderBody: (container) =>
      renderTuningPanel(container, {
        running: () => host.status() === 'running',
        rows: () =>
          [...tunables].sort(([a], [b]) => a.localeCompare(b)).map(([topic, t]): Row => {
            const origin = t.found && 'origin' in t.found ? t.found.origin : undefined
            return {
              topic,
              whole: whole(t),
              value: t.value,
              started: t.started,
              range: sliderRange(t.started, t.value, whole(t)),
              place: origin && decodeURIComponent(origin.literal.path.slice(origin.literal.path.lastIndexOf('/') + 1)),
              note: t.note ?? (t.found && 'why' in t.found && t.value !== t.started ? t.found.why : undefined),
              saved: t.saved === true,
              canSave: origin !== undefined
            }
          }),
        set(topic, value) {
          const t = tunables.get(topic)
          if (!t || host.status() !== 'running') return
          t.value = value
          t.note = undefined
          nt.publish(topic, t.type, value)
          changed()
        },
        save(topic) {
          void save(topic)
            .catch((error: unknown) => {
              const t = tunables.get(topic)
              if (t) t.note = `Not saved: ${error instanceof Error ? error.message : String(error)}`
            })
            .finally(changed)
        },
        open(topic) {
          const found = tunables.get(topic)?.found
          if (!found || !('origin' in found)) return
          const { literal } = found.origin
          void placeOf(literal.path, literal.start).then(({ document, position }) => api.window.showTextDocument(document, { selection: new api.Range(position, document.positionAt(literal.end)) }))
        },
        onChange(listener) {
          listeners.add(listener)
          return { dispose: () => listeners.delete(listener) }
        }
      })
  })
  api.commands.registerCommand('wpilib.tuning.show', () => api.commands.executeCommand(`${VIEW_ID}.focus`))
}
