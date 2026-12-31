import type * as vscode from 'vscode'
import { RunWatch, sourceLinks, type Finding } from './watch.ts'

// Says in plain words why the robot program crashed or runs slowly, in the terminal and at the line in the Problems
// view, and makes the project's own lines in the terminal links.

const YELLOW = '\x1b[33m'
const RESET = '\x1b[0m'
const LEAD = { crash: 'The robot program crashed', exception: 'Something went wrong in the robot program', slow: 'Slow loop' }

export interface RunHelp {
  /** Follows one run of a project. `sources` are its files by their path under src/main/java. */
  start(root: vscode.Uri, sources: Record<string, Uint8Array>): {
    /** Takes what the program prints and returns what to print after it. */
    add(text: string): string
    end(): string
  }
}

interface TraceLink extends vscode.TerminalLink {
  uri: vscode.Uri
  line: number
}

function registerTraceLinks(api: typeof vscode): void {
  api.window.registerTerminalLinkProvider({
    async provideTerminalLinks({ line }): Promise<TraceLink[]> {
      const folder = api.workspace.workspaceFolders?.[0]?.uri
      if (!folder) return []
      const links: TraceLink[] = []
      for (const { path, line: number, start, length } of sourceLinks(line)) {
        const uri = api.Uri.joinPath(folder, path)
        const there = await api.workspace.fs.stat(uri).then(() => true, () => false)
        if (there && !links.some((link) => link.startIndex === start)) links.push({ startIndex: start, length, tooltip: 'Open the line', uri, line: number })
      }
      return links
    },
    async handleTerminalLink(link: vscode.TerminalLink) {
      const { uri, line } = link as TraceLink
      const at = new api.Position(line - 1, 0)
      await api.window.showTextDocument(uri, { selection: new api.Range(at, at) })
    }
  })
}

export function createRunHelp(api: typeof vscode): RunHelp {
  const problems = api.languages.createDiagnosticCollection('robot-run')
  registerTraceLinks(api)
  // An edit may have fixed it, and the lines no longer match
  api.workspace.onDidChangeTextDocument((e) => {
    if (e.contentChanges.length && problems.has(e.document.uri)) problems.delete(e.document.uri)
  })

  return {
    start(root, sources) {
      problems.clear()
      const decoder = new TextDecoder()
      const texts = Object.fromEntries(Object.entries(sources).flatMap(([path, data]) => (path.endsWith('.java') ? [[path, decoder.decode(data)]] : [])))
      const watch = new RunWatch(texts)
      const tell = (findings: Finding[]) =>
        findings
          .map(({ kind, path, line, message }) => {
            if (path && line) {
              const uri = api.Uri.joinPath(root, 'src/main/java', path)
              const indent = texts[path].split('\n')[line - 1]?.search(/\S|$/) ?? 0
              const severity = kind === 'crash' ? api.DiagnosticSeverity.Error : api.DiagnosticSeverity.Warning
              const diagnostic = new api.Diagnostic(new api.Range(line - 1, indent, line - 1, Number.MAX_SAFE_INTEGER), `${LEAD[kind]}. ${message}`, severity)
              diagnostic.source = 'Robot program'
              problems.set(uri, [...(problems.get(uri) ?? []), diagnostic])
            }
            return `\n${YELLOW}${LEAD[kind]}${RESET}${path ? ` at src/main/java/${path}:${line}` : ''}\n  ${message}\n\n`
          })
          .join('')
      return { add: (text) => tell(watch.add(text)), end: () => tell(watch.end()) }
    }
  }
}
