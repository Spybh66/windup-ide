import { SIM_HOST_GLOBAL, type SimHost } from '@frc-dev-wasm/runtime'
import type { Topic } from './live.ts'

/** What a drawing can see of the IDE around it. */
export interface World {
  /** Whether a robot program runs in the simulator. */
  running(): boolean
  /** The newest value of every NetworkTables topic, by name. */
  topics(): Map<string, Topic>
}

export function createWorld(): World {
  const globals = window as unknown as Record<string, unknown>
  return {
    running: () => (globals[SIM_HOST_GLOBAL] as SimHost | undefined)?.status() === 'running',
    topics: () => new Map(((globals.frcDevWasmNt4 as { getTopics(): Topic[] } | undefined)?.getTopics() ?? []).map((topic) => [topic.name, topic]))
  }
}
