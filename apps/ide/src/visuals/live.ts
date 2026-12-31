// Reads what the live drawings show from the topics of a running robot program. No browser imports, so Node tests can
// load it.
import { decodeStruct } from '@frc-dev-wasm/learn'
import type { Rollers } from '../fieldfuel/core.ts'
import { DEFAULT_TOPICS } from '../fieldfuel/topics.ts'

export interface Topic {
  name: string
  type: string
  value: unknown
}

export const WHEELS_TOPIC = '/AdvantageKit/RealOutputs/SwerveStates/Measured'
/** The wheels in the order the drive logs them. */
export const WHEELS = ['Front left', 'Front right', 'Back left', 'Back right']

export interface Wheel {
  /** Meters per second. */
  speed: number
  /** Degrees counterclockwise from the robot's front. */
  degrees: number
}

/** The speed and angle of each swerve module, or undefined for another type. */
export function decodeWheels({ type, value }: Topic): Wheel[] | undefined {
  if (!/^struct:SwerveModule(Velocity|State)\[\]$/.test(type) || !(value instanceof Uint8Array) || value.byteLength % 16) return undefined
  const view = new DataView(value.buffer, value.byteOffset, value.byteLength)
  return Array.from({ length: value.byteLength / 16 }, (_, i) => ({ speed: view.getFloat64(i * 16, true), degrees: (view.getFloat64(i * 16 + 8, true) * 180) / Math.PI }))
}

export interface LiveRobot {
  x: number
  y: number
  degrees: number
  wheels: Wheel[]
}

export function readRobot(topics: Map<string, Topic>): LiveRobot | undefined {
  const pose = topics.get(DEFAULT_TOPICS.pose)
  const at = pose?.value instanceof Uint8Array ? decodeStruct(pose.type, pose.value) : undefined
  if (!at || !('degrees' in at) || !('x' in at)) return undefined
  const wheels = topics.get(WHEELS_TOPIC)
  return { x: at.x, y: at.y, degrees: at.degrees, wheels: (wheels && decodeWheels(wheels)) ?? [] }
}

export interface LiveRollers extends Rollers {
  feederRotationsPerSecond: number
}

export function readRollers(topics: Map<string, Topic>): LiveRollers | undefined {
  const number = (name: string) => {
    const value = topics.get(name)?.value
    return typeof value === 'number' ? value : undefined
  }
  const launcherVolts = number(DEFAULT_TOPICS.launcherVolts)
  const feederVolts = number(DEFAULT_TOPICS.feederVolts)
  if (launcherVolts === undefined || feederVolts === undefined) return undefined
  return {
    launcherVolts,
    feederVolts,
    launcherRotationsPerSecond: number(DEFAULT_TOPICS.launcherRotationsPerSecond) ?? 0,
    feederRotationsPerSecond: number(DEFAULT_TOPICS.feederVolts.replace(/Volts$/, 'VelocityRotationsPerSecond')) ?? 0
  }
}

/** How fast a drawn roller turns, in turns per second. Its real speed would only flicker. */
export const drawnTurns = (rotationsPerSecond: number): number => (Math.abs(rotationsPerSecond) < 0.2 ? 0 : Math.sign(rotationsPerSecond) * Math.min(1.5, 0.3 + Math.abs(rotationsPerSecond) / 40))

export const NOT_RUNNING = 'No robot program is running, so this drawing stands still. Start the simulation to see it move.'
