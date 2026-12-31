// Tells the fs shim where the extension is, then activates it
import type * as vscode from 'vscode'
import { mount, mountMemory } from 'fs'
import { activate as activateDependency, deactivate } from 'vscode-java-dependency-src/extension'
import type { JavaHost } from '../host'
import { withSlashes } from './context'

export async function activate(original: vscode.ExtensionContext) {
  const context = withSlashes(original)
  const { base, files } = (globalThis as unknown as { frcDevWasmJava: JavaHost }).frcDevWasmJava.extensions['java-dependency']
  mount(context.extensionPath, base, files)
  mountMemory([context.globalStoragePath, context.storagePath ?? ''])
  return activateDependency(context)
}

export { deactivate }
