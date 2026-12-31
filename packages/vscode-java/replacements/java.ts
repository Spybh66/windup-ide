// Tells the fs shim where the extension is, then activates it
import type * as vscode from 'vscode'
import { mount, mountMemory } from 'fs'
import { activate as activateJava, deactivate } from 'vscode-java-src/extension'
import type { JavaHost } from '../host'
import { withSlashes } from './context'

export async function activate(original: vscode.ExtensionContext) {
  const context = withSlashes(original)
  const { base, files } = (globalThis as unknown as { frcDevWasmJava: JavaHost }).frcDevWasmJava.extensions.java
  mount(context.extensionPath, base, files)
  mountMemory([context.globalStoragePath, context.storagePath ?? ''])
  // Where the extension looks for the language server and its configuration
  process.env.JDT_LS_PATH = `${context.extensionPath}/server`
  return activateJava(context)
}

export { deactivate }
