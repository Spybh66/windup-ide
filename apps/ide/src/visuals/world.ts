import type * as vscode from 'vscode'
import { SIM_HOST_GLOBAL, type SimHost } from '@frc-dev-wasm/runtime'
import type { Location } from '../robotmap/map.ts'
import { Project } from '../robotmap/project.ts'
import type { Sources } from '../robotmap/sources.ts'
import type { Topic } from './live.ts'

/** What a drawing can see of the IDE around it. */
export interface World {
  /** Whether a robot program runs in the simulator. */
  running(): boolean
  /** The newest value of every NetworkTables topic, by name. */
  topics(): Map<string, Topic>
  /** The Java code of the open project. */
  project(): Promise<Project>
  /** Calls back when the code changed. Returns what ends it. */
  onCodeChange(listener: () => void): () => void
  /** Opens a place in the code and selects it. */
  open(at: Location): void
  /** The address of a file in the lesson's folder. */
  media(file: string): string | undefined
}

export function createWorld(api: typeof vscode, sources: Sources): Omit<World, 'media'> {
  const globals = window as unknown as Record<string, unknown>
  const listeners = new Set<() => void>()
  sources.onChange(() => {
    for (const listener of listeners) listener()
  })
  return {
    running: () => (globals[SIM_HOST_GLOBAL] as SimHost | undefined)?.status() === 'running',
    topics: () => new Map(((globals.frcDevWasmNt4 as { getTopics(): Topic[] } | undefined)?.getTopics() ?? []).map((topic) => [topic.name, topic])),
    project: async () => new Project(await sources.read()),
    onCodeChange(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    open: (at) => void api.commands.executeCommand('wpilib.robotMap.open', at)
  }
}
