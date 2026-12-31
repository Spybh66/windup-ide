import type * as vscode from 'vscode'
import { parseJava, type JavaFile } from './java.ts'

// The open project's Java files, with unsaved edits, read once for everything that looks at the source.

const SOURCES = 'src/main/java/**/*.java'
const MAX_FILES = 2000
// A folder from disk does not report every change made outside the page, so a file's text is not kept for long
const KEEP_MS = 10_000

export interface Sources {
  /** The parsed files, each with its URI as text for a path. `fresh` reads every file again, for a caller that writes. */
  read(options?: { fresh: boolean }): Promise<JavaFile[]>
  /** Calls back on every edit, and when a file is added, changed on disk or removed. */
  onChange(listener: () => void): void
}

export function createSources(api: typeof vscode): Sources {
  const parsed = new Map<string, JavaFile>()
  const decoder = new TextDecoder()
  const listeners: Array<() => void> = []
  // The text of files that no editor has open, and the read that is under way for the code as it is
  const onDisk = new Map<string, { text: string; at: number }>()
  let reading: Promise<JavaFile[]> | undefined
  let edits = 0
  const changed = () => {
    edits++
    reading = undefined
    for (const listener of listeners) listener()
  }
  const isSource = (uri: vscode.Uri) => uri.path.endsWith('.java') && uri.path.includes('/src/main/java/')
  api.workspace.onDidChangeTextDocument((e) => isSource(e.document.uri) && changed())
  const folder = api.workspace.workspaceFolders?.[0]
  if (folder) {
    const watcher = api.workspace.createFileSystemWatcher(new api.RelativePattern(folder, SOURCES))
    const changedOnDisk = (uri: vscode.Uri) => {
      onDisk.delete(uri.toString())
      changed()
    }
    watcher.onDidCreate(changedOnDisk)
    watcher.onDidChange(changedOnDisk)
    watcher.onDidDelete(changedOnDisk)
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

  async function readAll(): Promise<JavaFile[]> {
    const found = folder ? await api.workspace.findFiles(new api.RelativePattern(folder, SOURCES), null, MAX_FILES) : []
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

  return {
    read(options) {
      if (options?.fresh) {
        onDisk.clear()
        reading = undefined
      }
      if (reading) return reading
      const mine = readAll().finally(() => {
        if (reading === mine) reading = undefined
      })
      return (reading = mine)
    },
    onChange: (listener) => void listeners.push(listener)
  }
}
