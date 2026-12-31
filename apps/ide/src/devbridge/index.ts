import type * as vscode from 'vscode'
import { SIM_HOST_GLOBAL, type SimHost } from '@frc-dev-wasm/runtime'
import { outputText } from '../learn/evidence'
import { bridgeHost, bridgeTarget, dispatch, stringParam, type BridgeHandlers, type BridgeRequest } from './protocol'

// The page side of the development bridge (protocol.ts). It runs only when the address carries
// ?devBridge=<port>:<token>, which `node scripts/dev-bridge.mjs serve` prints.

interface NtTopic {
  name: string
  type: string
  value?: unknown
}
interface NtServer {
  getTopics(): NtTopic[]
  publish(name: string, type: string, value: unknown): void
}

const globals = window as unknown as Record<string, unknown>
const simHost = () => globals[SIM_HOST_GLOBAL] as SimHost | undefined
const ntServer = () => globals.frcDevWasmNt4 as NtServer | undefined

function need<T>(value: T | undefined, what: string): T {
  if (value === undefined) throw new Error(`${what} is not available`)
  return value
}

// Binary values would not survive JSON
const jsonValue = (value: unknown) => (value instanceof Uint8Array ? { bytes: value.length } : value)

/** The IDE's build tools, which run without the dialogs their commands show. */
export interface BridgeTools {
  build(): Promise<boolean>
  test(tests?: string[]): Promise<boolean>
  simulate(): Promise<boolean>
  stop(): Promise<void>
}

function handlers(api: typeof vscode, tools: BridgeTools): BridgeHandlers {
  const uri = (params: Record<string, unknown>) => api.Uri.file(stringParam(params, 'path'))
  return {
    ping: () => ({ page: window.location.origin, folder: api.workspace.workspaceFolders?.[0]?.uri.path ?? null, sim: simHost()?.status() ?? null }),
    'fs.list': async (params) => (await api.workspace.fs.readDirectory(uri(params))).map(([name, type]) => ({ name, directory: type === api.FileType.Directory })),
    'fs.delete': async (params) => api.workspace.fs.delete(uri(params), { recursive: true, useTrash: false }),
    'fs.read': async (params) => new TextDecoder().decode(await api.workspace.fs.readFile(uri(params))),
    'fs.write': async (params) => {
      if (typeof params.text !== 'string') throw new Error('parameter text must be a string')
      await api.workspace.fs.writeFile(uri(params), new TextEncoder().encode(params.text))
    },
    'vscode.command': (params) => api.commands.executeCommand(stringParam(params, 'command'), ...(Array.isArray(params.args) ? (params.args as unknown[]) : [])),
    'vscode.commands': async (params) => (await api.commands.getCommands(true)).filter((id) => id.includes(typeof params.filter === 'string' ? params.filter : '')),
    'console.tail': (params) => outputText().slice(-(typeof params.chars === 'number' ? params.chars : 4000)),
    build: () => tools.build(),
    test: (params) => tools.test(Array.isArray(params.tests) ? (params.tests as string[]) : undefined),
    'sim.start': () => tools.simulate(),
    'sim.stop': () => tools.stop(),
    'config.get': (params) => api.workspace.getConfiguration().get(stringParam(params, 'key')),
    'config.set': (params) => api.workspace.getConfiguration().update(stringParam(params, 'key'), params.value, api.ConfigurationTarget.Global),
    'sim.status': () => need(simHost(), 'the simulation host').status(),
    'sim.snapshot': () => need(simHost(), 'the simulation host').snapshot(),
    'sim.send': (params) => {
      const message = params.message as { type?: unknown; device?: unknown; data?: unknown } | undefined
      if (!message || typeof message.type !== 'string' || typeof message.device !== 'string' || typeof message.data !== 'object' || message.data === null) {
        throw new Error('parameter message must be {type, device, data}')
      }
      need(simHost(), 'the simulation host').send(message as Parameters<SimHost['send']>[0])
    },
    'nt.topics': (params) =>
      need(ntServer(), 'the NetworkTables server')
        .getTopics()
        .filter((topic) => topic.name.includes(typeof params.filter === 'string' ? params.filter : ''))
        .map((topic) => ({ name: topic.name, type: topic.type })),
    'nt.get': (params) => {
      const name = stringParam(params, 'name')
      const topic = need(ntServer(), 'the NetworkTables server').getTopics().find((t) => t.name === name)
      if (!topic) throw new Error(`no topic ${name}`)
      return { name: topic.name, type: topic.type, value: jsonValue(topic.value) }
    },
    // Publishes a value as a dashboard would, so the robot program reads it
    'nt.set': (params) => {
      const type = stringParam(params, 'type')
      const value = params.value
      if (!(typeof value === 'number' || typeof value === 'boolean' || typeof value === 'string')) throw new Error('parameter value must be a number, a boolean or text')
      need(ntServer(), 'the NetworkTables server').publish(stringParam(params, 'name'), type, value)
    }
  }
}

let stop: (() => void) | undefined
let lessonOpen = false

/** Ends the bridge for this page load. A lesson calls it when it opens: a learner's page is not driven from outside. */
export function stopDevBridge(): void {
  lessonOpen = true
  stop?.()
}

/** Starts the bridge when the page address asks for it. */
export function startDevBridge(api: typeof vscode, tools: BridgeTools): void {
  const target = bridgeTarget(window.location.search)
  if (!target || lessonOpen || !bridgeHost(window.location.hostname)) return
  const base = `http://127.0.0.1:${target.port}`
  const headers = { 'content-type': 'application/json', 'x-dev-bridge-token': target.token }
  const table = handlers(api, tools)

  // Anyone looking at the page can see that it is being driven
  const item = api.window.createStatusBarItem(api.StatusBarAlignment.Right, 1000)
  item.backgroundColor = new api.ThemeColor('statusBarItem.warningBackground')
  const show = (connected: boolean) => {
    item.text = `$(plug) Dev bridge ${connected ? 'connected' : 'waiting'}`
    item.tooltip = `This page takes commands from a development tool on this computer, port ${target.port}. Remove devBridge from the address to stop.`
    item.show()
  }
  show(false)

  const abort = new AbortController()
  stop = () => {
    abort.abort()
    item.text = '$(plug) Dev bridge off'
    item.tooltip = 'The development bridge stops while a lesson is open. Reload the page without the lesson to use it again.'
  }

  let first = true
  const loop = async () => {
    while (!abort.signal.aborted) {
      try {
        // The first poll asks for an answer at once, so the status bar shows the connection without a call
        const response = await fetch(`${base}/poll${first ? '?now' : ''}`, { method: 'POST', headers, body: '{}', signal: abort.signal })
        if (response.status === 403) {
          item.text = '$(plug) Dev bridge refused'
          return
        }
        if (!response.ok) throw new Error(String(response.status))
        show(true)
        first = false
        const requests = (await response.json()) as BridgeRequest[]
        for (const request of requests) {
          if (abort.signal.aborted) break
          void dispatch(table, request).then((result) => fetch(`${base}/result`, { method: 'POST', headers, body: JSON.stringify(result) }).catch(() => undefined))
        }
      } catch {
        if (abort.signal.aborted) return
        show(false)
        await new Promise((resolve) => setTimeout(resolve, 2000))
      }
    }
  }
  void loop()
}
