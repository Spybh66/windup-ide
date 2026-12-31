import type * as vscode from 'vscode'

const slashes = (path: string) => path.replaceAll('\\', '/')

// In a browser on Windows VS Code gives paths with backslashes, but the fs shim and the language server's VM know only
// paths with slashes. The build does the same for the fsPath of a URI.
export function withSlashes(context: vscode.ExtensionContext): vscode.ExtensionContext {
  return Object.create(context, {
    extensionPath: { value: slashes(context.extensionPath) },
    storagePath: { value: context.storagePath && slashes(context.storagePath) },
    globalStoragePath: { value: slashes(context.globalStoragePath) },
    asAbsolutePath: { value: (relative: string) => slashes(context.asAbsolutePath(relative)) }
  })
}
