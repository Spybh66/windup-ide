import type * as vscode from 'vscode'
import { parseJava, type JavaFile } from './java.ts'

// The open project's Java files, with unsaved edits, read once for everything that looks at the source.

const SOURCES = 'src/main/java/**/*.java'
const MAX_FILES = 2000

export interface Sources {
  /** The parsed files, each with its URI as text for a path. */
  read(): Promise<JavaFile[]>
  /** Calls back on every edit, and when a file is added, changed on disk or removed. */
  onChange(listener: () => void): void
}

export function createSources(api: typeof vscode): Sources {
  const parsed = new Map<string, JavaFile>()
  const decoder = new TextDecoder()
  const listeners: Array<() => void> = []
  const changed = () => {
    for (const listener of listeners) listener()
  }
  const isSource = (uri: vscode.Uri) => uri.path.endsWith('.java') && uri.path.includes('/src/main/java/')
  api.workspace.onDidChangeTextDocument((e) => isSource(e.document.uri) && changed())
  const folder = api.workspace.workspaceFolders?.[0]
  if (folder) {
    const watcher = api.workspace.createFileSystemWatcher(new api.RelativePattern(folder, SOURCES))
    watcher.onDidCreate(changed)
    watcher.onDidChange(changed)
    watcher.onDidDelete(changed)
  }

  return {
    async read() {
      const found = folder ? await api.workspace.findFiles(new api.RelativePattern(folder, SOURCES), null, MAX_FILES) : []
      const open = new Map(api.workspace.textDocuments.map((d) => [d.uri.toString(), d]))
      const files: JavaFile[] = []
      for (const uri of found.sort((a, b) => a.path.localeCompare(b.path))) {
        const key = uri.toString()
        const text = open.get(key)?.getText() ?? (await api.workspace.fs.readFile(uri).then((b) => decoder.decode(b), () => undefined))
        if (text === undefined) continue
        const known = parsed.get(key)
        const file = known?.text === text ? known : parseJava(key, text)
        parsed.set(key, file)
        files.push(file)
      }
      for (const key of parsed.keys()) if (!files.some((f) => f.path === key)) parsed.delete(key)
      return files
    },
    onChange: (listener) => void listeners.push(listener)
  }
}
