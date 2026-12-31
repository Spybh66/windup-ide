import type * as vscode from 'vscode'
import { parseJava, type JavaFile } from './java.ts'

// The open project's Java files, with unsaved edits, read once for everything that looks at the source.
// Code outside src, such as a program that a lesson hands out to read, is kept apart from the robot program.

const SOURCES = 'src/main/java/**/*.java'
const OTHER = '*/**/*.java'
const NOT_OTHER = '{src,build,bin,lesson-backup,.*}/**'
const MAX_FILES = 2000
// A folder from disk does not report every change made outside the page, so a file's text is not kept for long
const KEEP_MS = 10_000

export interface Sources {
  /** The parsed files, each with its URI as text for a path. `fresh` reads every file again, for a caller that writes. */
  read(options?: { fresh: boolean }): Promise<JavaFile[]>
  /** The files outside src, by the folder of the project they are in. */
  readOthers(): Promise<Map<string, JavaFile[]>>
  /** Calls back on every edit, and when a file is added, changed on disk or removed. */
  onChange(listener: () => void): void
}

export function createSources(api: typeof vscode): Sources {
  const program = new Map<string, JavaFile>()
  const others = new Map<string, JavaFile>()
  const decoder = new TextDecoder()
  const listeners: Array<() => void> = []
  // The text of files that no editor has open, and the reads that are under way for the code as it is
  const onDisk = new Map<string, { text: string; at: number }>()
  const reading = new Map<string, Promise<JavaFile[]>>()
  let edits = 0
  const changed = () => {
    edits++
    reading.clear()
    for (const listener of listeners) listener()
  }
  const folder = api.workspace.workspaceFolders?.[0]
  const inProject = (uri: vscode.Uri) => (folder && uri.path.startsWith(`${folder.uri.path}/`) ? uri.path.slice(folder.uri.path.length + 1) : '')
  const onFile = (uri: vscode.Uri) => {
    const path = inProject(uri)
    if (path.endsWith('.java') && (path.startsWith('src/main/java/') || !/^(?:src|build|bin|lesson-backup|\..*?)\//.test(path))) changed()
  }
  api.workspace.onDidChangeTextDocument((e) => onFile(e.document.uri))
  if (folder) {
    const watcher = api.workspace.createFileSystemWatcher(new api.RelativePattern(folder, '**/*.java'))
    const onDiskChange = (uri: vscode.Uri) => {
      onDisk.delete(uri.toString())
      onFile(uri)
    }
    watcher.onDidCreate(onDiskChange)
    watcher.onDidChange(onDiskChange)
    watcher.onDidDelete(onDiskChange)
  }

  async function textOnDisk(uri: vscode.Uri): Promise<string | undefined> {
    const key = uri.toString()
    const known = onDisk.get(key)
    if (known && performance.now() - known.at < KEEP_MS) return known.text
    const before = edits
    const text = await api.workspace.fs.readFile(uri).then((b) => decoder.decode(b), () => undefined)
    if (text !== undefined && before === edits) onDisk.set(key, { text, at: performance.now() })
    return text
  }

  async function parse(pattern: string, exclude: string | null, parsed: Map<string, JavaFile>): Promise<JavaFile[]> {
    const found = folder ? await api.workspace.findFiles(new api.RelativePattern(folder, pattern), exclude === null ? null : new api.RelativePattern(folder, exclude), MAX_FILES) : []
    const open = new Map(api.workspace.textDocuments.map((d) => [d.uri.toString(), d]))
    const files: JavaFile[] = []
    for (const uri of found.sort((a, b) => a.path.localeCompare(b.path))) {
      const key = uri.toString()
      const document = open.get(key)
      // An editor that closes leaves what was saved, which may not be what was read before
      if (document) onDisk.delete(key)
      const text = document?.getText() ?? (await textOnDisk(uri))
      if (text === undefined) continue
      const known = parsed.get(key)
      const file = known?.text === text ? known : parseJava(key, text)
      parsed.set(key, file)
      files.push(file)
    }
    const present = new Set(files.map((f) => f.path))
    for (const key of parsed.keys()) if (!present.has(key)) parsed.delete(key)
    return files
  }

  function shared(pattern: string, run: () => Promise<JavaFile[]>): Promise<JavaFile[]> {
    const known = reading.get(pattern)
    if (known) return known
    const mine = run().finally(() => {
      if (reading.get(pattern) === mine) reading.delete(pattern)
    })
    reading.set(pattern, mine)
    return mine
  }

  return {
    read(options) {
      if (options?.fresh) {
        onDisk.clear()
        reading.clear()
      }
      return shared(SOURCES, () => parse(SOURCES, null, program))
    },
    async readOthers() {
      const groups = new Map<string, JavaFile[]>()
      for (const file of await shared(OTHER, () => parse(OTHER, NOT_OTHER, others))) {
        const name = inProject(api.Uri.parse(file.path)).split('/')[0]
        groups.set(name, [...(groups.get(name) ?? []), file])
      }
      return groups
    },
    onChange: (listener) => void listeners.push(listener)
  }
}
