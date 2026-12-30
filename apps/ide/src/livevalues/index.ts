import type * as vscode from 'vscode'
import { SIM_HOST_GLOBAL, type SimHost } from '@frc-dev-wasm/runtime'
import { Project } from '../robotmap/project.ts'
import type { Sources } from '../robotmap/sources.ts'
import { describe, type Topic } from './format.ts'
import { findSites, type Site } from './sites.ts'

// While a simulation runs, the newest value a line logs is shown at the end of that line.

const SETTING = 'wpilib.liveValues'
const SHOW_MS = 200
const READ_DELAY_MS = 400

export const LIVE_PROPERTIES = {
  [SETTING]: {
    type: 'boolean' as const,
    default: true,
    markdownDescription: 'While a simulation runs, shows the newest value at the end of each line that logs one with `Logger.recordOutput`, `@AutoLogOutput`, `@AutoLog` or `Telemetry.log`.'
  }
}

export function registerLiveValues(api: typeof vscode, sources: Sources): void {
  const globals = window as unknown as Record<string, unknown>
  const running = () => (globals[SIM_HOST_GLOBAL] as SimHost | undefined)?.status() === 'running'
  const topics = () => (globals.frcDevWasmNt4 as { getTopics(): Topic[] } | undefined)?.getTopics() ?? []
  const enabled = () => api.workspace.getConfiguration().get<boolean>(SETTING) !== false

  const decoration = api.window.createTextEditorDecorationType({
    after: { color: new api.ThemeColor('editorCodeLens.foreground'), margin: '0 0 0 2em', fontStyle: 'italic' },
    rangeBehavior: api.DecorationRangeBehavior.ClosedClosed
  })
  let sites: Site[] | undefined
  // The topics of a site stay the same between topics coming and going
  const matched = new Map<Site, { count: number; names: string[] }>()
  const shown = new Map<vscode.TextEditor, string>()
  let reading = false
  let readAt = 0
  let edits = 0

  async function read(): Promise<void> {
    reading = true
    try {
      const before = edits
      const found = findSites(new Project(await sources.read()))
      // An edit made in the meantime moved the lines
      if (before === edits) sites = found
      matched.clear()
    } finally {
      reading = false
    }
  }

  function show(): void {
    const all = topics()
    const byName = new Map(all.map((t) => [t.name, t]))
    for (const editor of api.window.visibleTextEditors) {
      const { document } = editor
      const lines = new Map<number, { text: string[]; hover: string[] }>()
      for (const site of sites ?? []) {
        if (site.path !== document.uri.toString()) continue
        let found = matched.get(site)
        if (found?.count !== all.length) {
          found = { count: all.length, names: all.filter((t) => site.topics.test(t.name)).map((t) => t.name).sort() }
          matched.set(site, found)
        }
        const value = describe(found.names.flatMap((name) => byName.get(name) ?? []))
        if (!value) continue
        const { line } = document.positionAt(site.end)
        const at = lines.get(line) ?? { text: [], hover: [] }
        lines.set(line, { text: [...at.text, value.text], hover: [...at.hover, ...value.hover] })
      }
      const key = JSON.stringify([...lines])
      if (shown.get(editor) === key) continue
      shown.set(editor, key)
      editor.setDecorations(
        decoration,
        [...lines].map(([line, { text, hover }]) => {
          const { end } = document.lineAt(line).range
          const message = new api.MarkdownString().appendCodeblock(hover.join('\n'), 'text')
          return { range: new api.Range(line, document.lineAt(line).firstNonWhitespaceCharacterIndex, end.line, end.character), hoverMessage: message, renderOptions: { after: { contentText: text.join('  |  ') } } }
        })
      )
    }
    for (const editor of shown.keys()) if (!api.window.visibleTextEditors.includes(editor)) shown.delete(editor)
  }

  function clear(): void {
    for (const editor of shown.keys()) editor.setDecorations(decoration, [])
    shown.clear()
    matched.clear()
  }

  sources.onChange(() => {
    edits++
    sites = undefined
    readAt = performance.now() + READ_DELAY_MS
  })
  setInterval(() => {
    if (!running() || !enabled()) {
      if (shown.size) clear()
      return
    }
    // While someone types, the last values stay where the editor moves them
    if (sites) show()
    else if (!reading && performance.now() >= readAt) void read().catch(() => (readAt = performance.now() + 5000))
  }, SHOW_MS)
}
