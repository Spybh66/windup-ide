import type * as vscode from 'vscode'
import { SIM_HOST_GLOBAL, type SimHost } from '@frc-dev-wasm/runtime'
import { Project } from '../robotmap/project.ts'
import type { Sources } from '../robotmap/sources.ts'
import { currentStates, describe, type Topic } from './format.ts'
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
  // The current state, in the enum that lists the states
  const stateDecoration = api.window.createTextEditorDecorationType({
    backgroundColor: new api.ThemeColor('editor.wordHighlightStrongBackground'),
    overviewRulerColor: new api.ThemeColor('editorOverviewRuler.wordHighlightStrongForeground'),
    after: { color: new api.ThemeColor('editorCodeLens.foreground'), margin: '0 0 0 2em', fontStyle: 'italic' },
    rangeBehavior: api.DecorationRangeBehavior.ClosedClosed
  })
  // When each logged state was first seen with its current value
  const entered = new Map<string, { value: unknown; at: number }>()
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

  function topicsOf(site: Site, all: Topic[], byName: Map<string, Topic>): Topic[] {
    let found = matched.get(site)
    if (found?.count !== all.length) {
      found = { count: all.length, names: all.filter((t) => site.topics.test(t.name)).map((t) => t.name).sort() }
      matched.set(site, found)
    }
    return found.names.flatMap((name) => byName.get(name) ?? [])
  }

  /** The current value of each logged enum, at its place in the enum. */
  function statesIn(document: vscode.TextDocument, all: Topic[], byName: Map<string, Topic>): vscode.DecorationOptions[] {
    const topicsOfEnum = new Map<string, { site: Site; topics: Map<string, Topic> }>()
    for (const site of sites ?? []) {
      if (site.states?.path !== document.uri.toString()) continue
      const key = [...site.states.values.values()][0].start.toString()
      const group = topicsOfEnum.get(key) ?? { site, topics: new Map<string, Topic>() }
      for (const topic of topicsOf(site, all, byName)) group.topics.set(topic.name, topic)
      topicsOfEnum.set(key, group)
    }
    const now = performance.now()
    return [...topicsOfEnum.values()].flatMap(({ site, topics }) =>
      currentStates([...topics.values()], (topic) => (now - (entered.get(topic.name)?.at ?? now)) / 1000).flatMap(({ value, text }) => {
        const place = site.states?.values.get(value)
        if (!place) return []
        const [start, end] = [document.positionAt(place.start), document.positionAt(place.end)]
        const { end: lineEnd } = document.lineAt(end.line).range
        // The name is marked, and the words go behind its comma
        return [{ range: new api.Range(start, end) }, { range: new api.Range(lineEnd, lineEnd), renderOptions: { after: { contentText: text } } }]
      })
    )
  }

  function show(): void {
    const all = topics()
    const byName = new Map(all.map((t) => [t.name, t]))
    // Followed while the file is closed too, so the time is right when it is opened
    for (const site of sites ?? []) {
      if (!site.states) continue
      for (const { name, value } of topicsOf(site, all, byName)) if (entered.get(name)?.value !== value) entered.set(name, { value, at: performance.now() })
    }
    for (const editor of api.window.visibleTextEditors) {
      const { document } = editor
      const lines = new Map<number, { text: string[]; hover: string[] }>()
      for (const site of sites ?? []) {
        if (site.path !== document.uri.toString()) continue
        const value = describe(topicsOf(site, all, byName))
        if (!value) continue
        const { line } = document.positionAt(site.end)
        const at = lines.get(line) ?? { text: [], hover: [] }
        lines.set(line, { text: [...at.text, value.text], hover: [...at.hover, ...value.hover] })
      }
      const states = statesIn(document, all, byName)
      const key = JSON.stringify([[...lines], states])
      if (shown.get(editor) === key) continue
      shown.set(editor, key)
      editor.setDecorations(stateDecoration, states)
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
    for (const editor of shown.keys()) {
      editor.setDecorations(decoration, [])
      editor.setDecorations(stateDecoration, [])
    }
    shown.clear()
    matched.clear()
    entered.clear()
  }

  sources.onChange(() => {
    edits++
    sites = undefined
    readAt = performance.now() + READ_DELAY_MS
  })
  setInterval(() => {
    if (!running() || !enabled()) {
      if (shown.size || entered.size) clear()
      return
    }
    // While someone types, the last values stay where the editor moves them
    if (sites) show()
    else if (!reading && performance.now() >= readAt) void read().catch(() => (readAt = performance.now() + 5000))
  }, SHOW_MS)
}
