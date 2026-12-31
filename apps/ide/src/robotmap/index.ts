import type * as vscode from 'vscode'
import type { JavaFile } from './java.ts'
import { freeId, portText, readRobotMap, type Location, type RobotMap } from './map.ts'
import { Project } from './project.ts'
import type { Sources } from './sources.ts'
import { robotWarnings, sharedPorts } from './warnings.ts'

// The Robot Map view in the Explorer: the robot's devices, mechanisms and controls, read from the project's source,
// and warnings in the Problems view about mistakes that compile. They work without a build and without the Java language server.

const READ_DELAY_MS = 600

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

export function registerRobotMap(api: typeof vscode, sources: Sources): void {
  const changed = new api.EventEmitter<void>()
  let nodes: Node[] = []
  let latest = 0
  const problems = api.languages.createDiagnosticCollection('robot')
  const warns = () => api.workspace.getConfiguration().get<boolean>(WARNINGS_SETTING) !== false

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
        // A group opens and closes with a click; its code is behind the leaves
        if (node.at && !node.children?.length) item.command = { command: 'wpilib.robotMap.open', title: 'Open the Code', arguments: [node.at] }
        return item
      }
    }
  })

  async function read(): Promise<void> {
    const mine = ++latest
    const [files, others] = await Promise.all([sources.read(), sources.readOthers()])
    if (mine === latest) show(files, others)
  }

  function show(files: JavaFile[], others: Map<string, JavaFile[]>): void {
    const project = new Project(files)
    const map = readRobotMap(project)
    nodes = mapNodes(map)
    for (const [name, code] of others) {
      const children = mapNodes(readRobotMap(new Project(code)))
      if (children.length) nodes.push({ label: name, detail: 'not part of your robot program', icon: 'folder', children, open: true })
    }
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
    for (const [path, list] of found) problems.set(api.Uri.parse(path), list)
  }

  let timer: ReturnType<typeof setTimeout> | undefined
  const later = () => {
    clearTimeout(timer)
    if (view.visible || warns()) timer = setTimeout(() => void read().catch(() => undefined), READ_DELAY_MS)
  }

  sources.onChange(later)
  view.onDidChangeVisibility(later)
  api.workspace.onDidChangeConfiguration((e) => {
    if (!e.affectsConfiguration(WARNINGS_SETTING)) return
    if (!warns()) problems.clear()
    later()
  })
  later()

  api.commands.registerCommand('wpilib.showRobotMap', () => api.commands.executeCommand(`${MAP_VIEW.id}.focus`))
  api.commands.registerCommand('wpilib.robotMap.open', async (at: Location) => {
    const document = await api.workspace.openTextDocument(api.Uri.parse(at.path))
    await api.window.showTextDocument(document, { selection: new api.Range(document.positionAt(at.start), document.positionAt(at.end)) })
  })
}
