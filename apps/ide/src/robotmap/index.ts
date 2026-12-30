import type * as vscode from 'vscode'
import { parseJava, type JavaFile } from './java.ts'
import { freeId, portText, readRobotMap, type Location, type RobotMap } from './map.ts'
import { Project } from './project.ts'
import { robotWarnings, sharedPorts } from './warnings.ts'

// The Robot Map view in the Explorer: the robot's devices, mechanisms and controls, read from the project's source,
// and warnings in the Problems view about mistakes that compile. They work without a build and without the Java language server.

const SOURCES = 'src/main/java/**/*.java'
const READ_DELAY_MS = 600
const MAX_FILES = 2000

export const MAP_VIEW = { id: 'wpilib.robotMap', name: 'Robot Map', visibility: 'collapsed' as const }
export const MAP_WELCOME = { view: MAP_VIEW.id, contents: 'Open a robot project to see its motors, sensors, ports and button bindings.' }
const WARNINGS_SETTING = 'wpilib.robotWarnings'
export const MAP_PROPERTIES = {
  [WARNINGS_SETTING]: {
    type: 'boolean' as const,
    default: true,
    markdownDescription: 'Warns in the editor and the Problems view about mistakes that compile and go wrong on a robot, such as two motors with the same CAN ID or code that stops the main loop.'
  }
}
export const MAP_COMMANDS = [{ command: 'wpilib.showRobotMap', title: 'Show Robot Map', category: 'WPILib' }]

interface Node {
  label: string
  detail?: string
  tooltip?: string
  icon: string
  at?: Location
  children?: Node[]
  open?: boolean
}

export function mapNodes(map: RobotMap): Node[] {
  const nodes: Node[] = []
  const controls: Node[] = map.controllers.map((c) => ({
    label: c.name,
    detail: c.port === undefined ? c.type : `gamepad ${c.port}`,
    tooltip: c.type,
    icon: 'game',
    at: c.at,
    open: true,
    children: map.bindings.filter((b) => b.controller === c.name).map((b) => ({ label: b.trigger, detail: `${b.command}, ${b.event}`, tooltip: `${b.trigger}, ${b.event}:\n${b.command}`, icon: 'record', at: b.at }))
  }))
  const names = new Set(map.controllers.map((c) => c.name))
  const others = map.bindings.filter((b) => !b.controller || !names.has(b.controller))
  if (others.length) controls.push({ label: 'Other triggers', icon: 'zap', children: others.map((b) => ({ label: b.trigger, detail: `${b.command}, ${b.event}`, tooltip: `${b.trigger}, ${b.event}:\n${b.command}`, icon: 'zap', at: b.at })) })
  if (controls.length) nodes.push({ label: 'Controls', icon: 'game', children: controls, open: true })

  const shared = new Set(sharedPorts(map.devices).flat())
  const deviceNode = (d: RobotMap['devices'][number]): Node => ({ label: d.name, detail: `${d.port} ${d.number ?? d.written}, ${d.type}`, tooltip: `${d.name}: ${d.type}, ${portText(d)}`, icon: shared.has(d) ? 'warning' : /encoder|coder|pigeon|imu|input|range|potentiometer/i.test(d.type) ? 'dashboard' : 'circuit-board', at: d.at })
  const owners = [...new Set([...map.mechanisms.map((m) => m.name), ...map.devices.map((d) => d.owner)])]
  for (const owner of owners) {
    const mechanism = map.mechanisms.find((m) => m.name === owner)
    const children = map.devices.filter((d) => d.owner === owner).map(deviceNode)
    if (mechanism?.defaultCommand) children.push({ label: 'By default', detail: mechanism.defaultCommand.text, tooltip: mechanism.defaultCommand.text, icon: 'debug-restart', at: mechanism.defaultCommand.at })
    if (mechanism?.commands.length) children.push({ label: 'Commands', icon: 'play', children: mechanism.commands.map((c) => ({ label: c.name, icon: 'symbol-method', at: c.at })) })
    nodes.push({ label: owner, icon: 'gear', at: mechanism?.at, children, open: true })
  }

  const groups = new Map<string, RobotMap['devices']>()
  for (const d of map.devices) {
    if (d.number === undefined || d.bus === undefined || !d.port) continue
    const key = d.port === 'CAN' ? `CAN${d.bus ? ` ${d.bus}` : ''}` : d.port === 'expansion hub' ? `Expansion hub ${d.bus}` : `${d.port[0].toUpperCase()}${d.port.slice(1)}`
    groups.set(key, [...(groups.get(key) ?? []), d])
  }
  if (groups.size) {
    nodes.push({
      label: 'Ports in use',
      icon: 'plug',
      children: [...groups].map(([label, devices]) => ({
        label,
        detail: devices[0].port === 'CAN' ? `next free ID: ${freeId(map.devices, devices[0].bus!)}` : undefined,
        icon: 'plug',
        children: devices.sort((a, b) => a.number! - b.number!).map((d) => ({ label: String(d.number), detail: `${d.name}, ${d.owner}`, tooltip: d.type, icon: shared.has(d) ? 'warning' : 'circle-small', at: d.at }))
      }))
    })
  }
  return nodes
}

export function registerRobotMap(api: typeof vscode): void {
  const changed = new api.EventEmitter<void>()
  let nodes: Node[] = []
  const uris = new Map<string, vscode.Uri>()
  const parsed = new Map<string, JavaFile>()
  const decoder = new TextDecoder()
  let latest = 0
  const problems = api.languages.createDiagnosticCollection('robot')
  const warns = () => api.workspace.getConfiguration().get<boolean>(WARNINGS_SETTING) !== false

  const uriOf = (at: Location) => uris.get(at.path)
  const view = api.window.createTreeView<Node>(MAP_VIEW.id, {
    treeDataProvider: {
      onDidChangeTreeData: changed.event,
      getChildren: (node) => (node ? node.children : nodes),
      getTreeItem(node) {
        const { Collapsed, Expanded, None } = api.TreeItemCollapsibleState
        const item = new api.TreeItem(node.label, node.children?.length ? (node.open ? Expanded : Collapsed) : None)
        item.description = node.detail
        item.tooltip = node.tooltip ?? (node.detail ? `${node.label}: ${node.detail}` : node.label)
        item.iconPath = new api.ThemeIcon(node.icon)
        const uri = node.at && uriOf(node.at)
        // A group opens and closes with a click; its code is behind the leaves
        if (uri && !node.children?.length) item.command = { command: 'wpilib.robotMap.open', title: 'Open the Code', arguments: [node.at] }
        return item
      }
    }
  })

  async function read(): Promise<void> {
    const mine = ++latest
    const folder = api.workspace.workspaceFolders?.[0]
    const found = folder ? await api.workspace.findFiles(new api.RelativePattern(folder, SOURCES), null, MAX_FILES) : []
    const open = new Map(api.workspace.textDocuments.map((d) => [d.uri.toString(), d]))
    const files: JavaFile[] = []
    for (const uri of found.sort((a, b) => a.path.localeCompare(b.path))) {
      const key = uri.toString()
      const text = open.get(key)?.getText() ?? (await api.workspace.fs.readFile(uri).then((b) => decoder.decode(b), () => undefined))
      if (mine !== latest) return
      if (text === undefined) continue
      const known = parsed.get(key)
      const file = known?.text === text ? known : parseJava(key, text)
      uris.set(key, uri)
      parsed.set(key, file)
      files.push(file)
    }
    for (const key of parsed.keys()) if (!files.some((f) => f.path === key)) parsed.delete(key)
    show(files)
  }

  function show(files: JavaFile[]): void {
    const project = new Project(files)
    const map = readRobotMap(project)
    nodes = mapNodes(map)
    changed.fire()

    const found = new Map<string, vscode.Diagnostic[]>()
    for (const { code, message, at } of warns() ? robotWarnings(project, map) : []) {
      const file = files.find((f) => f.path === at.path)!
      const position = (offset: number) => {
        const before = file.text.slice(0, offset).split('\n')
        return new api.Position(before.length - 1, before[before.length - 1].length)
      }
      const diagnostic = new api.Diagnostic(new api.Range(position(at.start), position(at.end)), message, api.DiagnosticSeverity.Warning)
      diagnostic.source = 'Robot'
      diagnostic.code = code
      found.set(at.path, [...(found.get(at.path) ?? []), diagnostic])
    }
    problems.clear()
    for (const [path, list] of found) problems.set(uris.get(path)!, list)
  }

  let timer: ReturnType<typeof setTimeout> | undefined
  const later = () => {
    clearTimeout(timer)
    if (view.visible || warns()) timer = setTimeout(() => void read().catch(() => undefined), READ_DELAY_MS)
  }

  const isSource = (uri: vscode.Uri) => uri.path.endsWith('.java') && uri.path.includes('/src/main/java/')
  api.workspace.onDidChangeTextDocument((e) => isSource(e.document.uri) && later())
  const folder = api.workspace.workspaceFolders?.[0]
  if (folder) {
    const watcher = api.workspace.createFileSystemWatcher(new api.RelativePattern(folder, SOURCES))
    watcher.onDidCreate(later)
    watcher.onDidChange(later)
    watcher.onDidDelete(later)
  }
  view.onDidChangeVisibility(later)
  api.workspace.onDidChangeConfiguration((e) => {
    if (!e.affectsConfiguration(WARNINGS_SETTING)) return
    if (!warns()) problems.clear()
    later()
  })
  later()

  api.commands.registerCommand('wpilib.showRobotMap', () => api.commands.executeCommand(`${MAP_VIEW.id}.focus`))
  api.commands.registerCommand('wpilib.robotMap.open', async (at: Location) => {
    const uri = uriOf(at)
    if (!uri) return
    const document = await api.workspace.openTextDocument(uri)
    await api.window.showTextDocument(document, { selection: new api.Range(document.positionAt(at.start), document.positionAt(at.end)) })
  })
}
