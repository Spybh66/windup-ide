import {
  FILE_CONCURRENCY,
  PALANTIR,
  isFormatted,
  limiter,
  palantirJar,
  readCodeStyle,
  tidyText,
  type CodeStyle,
  type JavaCompiler,
  type JavaStyle,
  type SpotlessFormat,
  type VendorJar,
  type VendorRequirement
} from '@frc-dev-wasm/runtime'
import type * as vscode from 'vscode'
import { plainText } from '../plainText'
import { GVERSION } from './buildCache'

// Spotless and Error Prone's fixes, as build.gradle sets them up. Both run in the compile JVM, from jars that the
// browser downloads from Maven Central.

// Hashes of the files that spotless last found or left formatted, so that a build only looks at what changed since
const STATE = 'build/frc-dev-wasm/spotless.json'

const encoder = new TextEncoder()
const decoder = new TextDecoder()

export interface Tools {
  compiler(): Promise<JavaCompiler>
  resolve(requirements: VendorRequirement[]): Promise<VendorJar[]>
}

export async function projectStyle(api: typeof vscode, root: vscode.Uri): Promise<CodeStyle> {
  const read = (name: string) => api.workspace.fs.readFile(api.Uri.joinPath(root, name)).then((data) => decoder.decode(data), () => '')
  return readCodeStyle(await read('build.gradle'), await read('gradle.properties'))
}

const taskName = (format: SpotlessFormat, action: string) => `spotless${format.name[0].toUpperCase()}${format.name.slice(1)}${action}`

// The formats a spotless task covers, or undefined when it is not one of the project's
export function spotlessTask(style: CodeStyle, task: string): { formats: SpotlessFormat[]; apply: boolean } | undefined {
  if (!style.formats.length) return undefined
  if (task === 'spotlessApply' || task === 'spotlessCheck') return { formats: style.formats, apply: task === 'spotlessApply' }
  for (const format of style.formats) {
    if (task === taskName(format, 'Apply')) return { formats: [format], apply: true }
    if (task === taskName(format, 'Check')) return { formats: [format], apply: false }
  }
  return undefined
}

export async function formatJava(tools: Tools, sources: Record<string, string>, style: JavaStyle) {
  const jars = await tools.resolve([palantirJar(style)])
  return (await tools.compiler()).format(sources, style, jars)
}

export interface SpotlessResult {
  // Files that were not formatted, relative to the project
  changed: string[]
  // Files the formatter could not read, with why
  failed: string[]
}

export async function runSpotless(api: typeof vscode, root: vscode.Uri, tools: Tools, formats: SpotlessFormat[], apply: boolean): Promise<SpotlessResult> {
  const limit = limiter(FILE_CONCURRENCY)
  const paths = await projectFiles(api, root)
  const changed = new Set<string>()
  const failed: string[] = []
  const state = await readState(api, root)
  for (const format of formats) {
    const settings = JSON.stringify(format)
    const known = state[format.name]?.settings === settings ? state[format.name].files : {}
    const clean: Record<string, string> = {}
    const texts = new Map<string, { text: string; hash: string }>()
    await Promise.all(
      paths
        .filter((path) => isFormatted(format, path))
        .map((path) =>
          limit(async () => {
            const data = await api.workspace.fs.readFile(api.Uri.joinPath(root, path)).then(undefined, () => undefined)
            if (!data) return
            const hash = await sha256(data)
            if (known[path] === hash) clean[path] = hash
            else {
              const text = decoder.decode(data)
              // The next build writes gversion's class again, as gversion lays it out
              if (!text.includes(GVERSION)) texts.set(path, { text, hash })
            }
          })
        )
    )
    const unix = Object.fromEntries([...texts].map(([path, { text }]) => [path, text.replaceAll('\r\n', '\n')]))
    let formatted: Record<string, string> = {}
    const unreadable = new Set<string>()
    if (format.java && texts.size) {
      const result = await formatJava(tools, unix, format.java)
      if (!result.success) throw new Error(result.diagnostics[0]?.message ?? 'The formatter failed')
      formatted = result.files
      for (const { file, line, message } of result.diagnostics) {
        if (file) unreadable.add(file)
        failed.push(`${file}:${line}: ${message}`)
      }
    }
    for (const [path, { text, hash }] of texts) {
      if (unreadable.has(path)) continue
      const tidy = tidyText(format, formatted[path] ?? unix[path])
      // As Spotless does, a file keeps the line ends of its first line
      const next = /^[^\n]*\r\n/.test(text) ? tidy.replaceAll('\n', '\r\n') : tidy
      if (next === text) clean[path] = hash
      else if (!apply) changed.add(path)
      else if (await replaceFile(api, api.Uri.joinPath(root, path), text, next)) {
        changed.add(path)
        clean[path] = await sha256(encoder.encode(next))
      } else failed.push(`${path}: changed while it was formatted, or has unsaved changes`)
    }
    state[format.name] = { settings, files: clean }
  }
  await writeState(api, root, state)
  return { changed: [...changed].sort(), failed }
}

// Writes a file unless it changed meanwhile, here or in an editor
export async function replaceFile(api: typeof vscode, file: vscode.Uri, before: string, after: string): Promise<boolean> {
  if (api.workspace.textDocuments.some((doc) => doc.isDirty && doc.uri.toString() === file.toString())) return false
  if (decoder.decode(await api.workspace.fs.readFile(file)) !== before) return false
  await api.workspace.fs.writeFile(file, encoder.encode(after))
  return true
}

// Format Document for Java: the project's Palantir Java Format settings, or the ones Spotless uses by default
export function registerJavaFormatter(api: typeof vscode, tools: (root: vscode.Uri) => Promise<Tools>): void {
  api.languages.registerDocumentFormattingEditProvider('java', {
    async provideDocumentFormattingEdits(document) {
      const root = api.workspace.getWorkspaceFolder(document.uri)?.uri
      if (!root) return []
      const text = document.getText()
      try {
        const style = (await projectStyle(api, root)).formats.find((format) => format.java)?.java ?? PALANTIR
        const { success, files, diagnostics } = await formatJava(await tools(root), { 'Source.java': text.replaceAll('\r\n', '\n') }, style)
        if (!success || diagnostics.length) {
          const [{ line, message }] = diagnostics
          void api.window.showErrorMessage(plainText(`Could not format this file: ${line ? `line ${line}: ` : ''}${message}`))
          return []
        }
        const formatted = files['Source.java']
        if (formatted === undefined) return []
        return [api.TextEdit.replace(new api.Range(document.positionAt(0), document.positionAt(text.length)), formatted)]
      } catch (error) {
        void api.window.showErrorMessage(plainText(`Could not format this file: ${error instanceof Error ? error.message : String(error)}`))
        return []
      }
    }
  })
}

// Every file of the project but the build output and git's own
async function projectFiles(api: typeof vscode, root: vscode.Uri): Promise<string[]> {
  const limit = limiter(FILE_CONCURRENCY)
  const walk = async (dir: string): Promise<string[]> => {
    const entries = await limit(() => api.workspace.fs.readDirectory(api.Uri.joinPath(root, dir)).then(undefined, () => [] as [string, vscode.FileType][]))
    const found = entries.map(async ([name, type]) => {
      if (type === api.FileType.File) return [`${dir}${name}`]
      if (type !== api.FileType.Directory || (!dir && /^(?:build|\.gradle|\.git)$/.test(name))) return []
      return walk(`${dir}${name}/`)
    })
    return (await Promise.all(found)).flat()
  }
  return walk('')
}

type State = Record<string, { settings: string; files: Record<string, string> }>

async function readState(api: typeof vscode, root: vscode.Uri): Promise<State> {
  try {
    return JSON.parse(decoder.decode(await api.workspace.fs.readFile(api.Uri.joinPath(root, STATE)))) as State
  } catch {
    return {}
  }
}

async function writeState(api: typeof vscode, root: vscode.Uri, state: State): Promise<void> {
  const file = api.Uri.joinPath(root, STATE)
  try {
    await api.workspace.fs.createDirectory(api.Uri.joinPath(file, '..'))
    await api.workspace.fs.writeFile(file, encoder.encode(JSON.stringify(state)))
  } catch {
    // The next run looks at every file again
  }
}

async function sha256(data: Uint8Array): Promise<string> {
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', data as Uint8Array<ArrayBuffer>))
  return [...hash].map((b) => b.toString(16).padStart(2, '0')).join('')
}
