import type * as vscode from 'vscode'
import { parseJava, type JavaFile } from './java.ts'

// The open project's Java files, with unsaved edits, read once for everything that looks at the source.
// Code outside src, such as a program that a lesson hands out to read, is kept apart from the robot program.

const SOURCES = 'src/main/java/**/*.java'
const OTHER = '*/**/*.java'
const NOT_OTHER = '{src,build,bin,lesson-backup,.*}/**'
const MAX_FILES = 2000

export interface Sources {
  /** The parsed files, each with its URI as text for a path. */
  read(): Promise<JavaFile[]>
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
  const changed = () => {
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
    watcher.onDidCreate(onFile)
    watcher.onDidChange(onFile)
    watcher.onDidDelete(onFile)
  }

  async function parse(pattern: string, exclude: string | null, parsed: Map<string, JavaFile>): Promise<JavaFile[]> {
    const found = folder ? await api.workspace.findFiles(new api.RelativePattern(folder, pattern), exclude === null ? null : new api.RelativePattern(folder, exclude), MAX_FILES) : []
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
  }

  return {
    read: () => parse(SOURCES, null, program),
    async readOthers() {
      const groups = new Map<string, JavaFile[]>()
      for (const file of await parse(OTHER, NOT_OTHER, others)) {
        const name = inProject(api.Uri.parse(file.path)).split('/')[0]
        groups.set(name, [...(groups.get(name) ?? []), file])
      }
      return groups
    },
    onChange: (listener) => void listeners.push(listener)
  }
}
