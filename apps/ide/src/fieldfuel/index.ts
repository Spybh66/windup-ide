import type * as vscode from 'vscode'
import { SIM_HOST_GLOBAL, type Nt4Server, type SimHost } from '@frc-dev-wasm/runtime'
import { decodeStruct } from '@frc-dev-wasm/learn'
import { FieldFuel } from './core'

// Runs the fuel on the field beside a simulation. It reads the robot's pose and rollers from NetworkTables, as a
// dashboard would, and publishes the fuel there, so the robot program needs no code for it.

export const FUEL_SETTING = 'wpilib.fieldFuel'
const TOPICS_SETTING = 'wpilib.fieldFuelTopics'
const FOLDER = '/FieldFuel'
const PERIOD_MS = 50

/** The topics of the KitBot lessons' program, which logs with AdvantageKit. */
export const DEFAULT_TOPICS = {
  pose: '/AdvantageKit/RealOutputs/Odometry/EstimatedPose',
  launcherVolts: '/AdvantageKit/Fuel/Launcher/Volts',
  launcherRotationsPerSecond: '/AdvantageKit/Fuel/Launcher/VelocityRotationsPerSecond',
  feederVolts: '/AdvantageKit/Fuel/Feeder/Volts'
}

export const FUEL_PROPERTIES = {
  [FUEL_SETTING]: {
    type: 'boolean',
    default: false,
    markdownDescription: 'Puts fuel, the 2026 game piece, on the simulated field. The robot can collect and launch it, and AdvantageScope draws the topic `/FieldFuel/Positions` as a game piece.'
  },
  [TOPICS_SETTING]: {
    type: 'object',
    default: DEFAULT_TOPICS,
    additionalProperties: { type: 'string' },
    markdownDescription: 'The NetworkTables topics the fuel follows the robot by: its pose as a `Pose2d`, the volts and speed of the launcher roller, and the volts of the feeder roller. The defaults fit the KitBot lessons.'
  }
} as const

export function registerFieldFuel(api: typeof vscode): void {
  const globals = window as unknown as Record<string, unknown>
  const host = globals[SIM_HOST_GLOBAL] as SimHost | undefined
  const nt = globals.frcDevWasmNt4 as Nt4Server | undefined
  if (!host || !nt) return

  let timer: number | undefined
  const stop = () => {
    window.clearInterval(timer)
    timer = undefined
  }
  const start = () => {
    if (timer !== undefined) return
    const topics = { ...DEFAULT_TOPICS, ...api.workspace.getConfiguration().get<Partial<typeof DEFAULT_TOPICS>>(TOPICS_SETTING) }
    const fuel = new FieldFuel()
    // The robot program has no use for these, and passing them on would cost it time every loop
    const publish = (name: string, type: string, value: number | Uint8Array) => nt.publish(name, type, value, { toRobot: false })
    const publishAll = () => {
      publish(`${FOLDER}/Positions`, 'struct:Translation3d[]', new Uint8Array(Float64Array.from(fuel.positions()).buffer))
      publish(`${FOLDER}/Held`, 'int', fuel.held)
      publish(`${FOLDER}/ScoredBlue`, 'int', fuel.scored.blue)
      publish(`${FOLDER}/ScoredRed`, 'int', fuel.scored.red)
    }
    let shown = false
    let last = performance.now()
    timer = window.setInterval(() => {
      const now = performance.now()
      const seconds = (now - last) / 1000
      last = now
      const values = new Map(nt.getTopics().map((topic) => [topic.name, topic]))
      const number = (name: string) => {
        const value = values.get(name)?.value
        return typeof value === 'number' ? value : 0
      }
      const topic = values.get(topics.pose)
      const pose = topic?.value instanceof Uint8Array ? decodeStruct(topic.type, topic.value) : undefined
      if (!pose || !('radians' in pose)) return
      // Published only from here on: the server takes the robot's clock with its first value, and drops what is older than a value it has
      if (!shown) publish('/.schema/struct:Translation3d', 'structschema', new TextEncoder().encode('double x;double y;double z'))
      const changed = fuel.update(seconds, { x: pose.x, y: pose.y, heading: pose.radians }, {
        launcherVolts: number(topics.launcherVolts),
        launcherRotationsPerSecond: number(topics.launcherRotationsPerSecond),
        feederVolts: number(topics.feederVolts)
      })
      if (changed || !shown) publishAll()
      shown = true
    }, PERIOD_MS)
  }

  const update = () => {
    if (host.status() === 'running' && api.workspace.getConfiguration().get(FUEL_SETTING) === true) start()
    else stop()
  }
  host.onStatus(update)
  api.workspace.onDidChangeConfiguration((event) => {
    if (event.affectsConfiguration(FUEL_SETTING) || event.affectsConfiguration(TOPICS_SETTING)) {
      stop()
      update()
    }
  })
}
