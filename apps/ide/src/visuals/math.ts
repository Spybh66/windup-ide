// The numbers behind the lesson visuals. No browser imports, so Node tests can load it.
// Angles are in degrees, counterclockwise. On the field 0 points away from the driver, on the robot to its front.
import type { TimelineStep } from '@frc-dev-wasm/learn'

const RADIANS = Math.PI / 180

/** An angle from above -180 to 180. */
export function wrap(degrees: number): number {
  const turned = ((degrees % 360) + 360) % 360
  return turned > 180 ? turned - 360 : turned
}

/** The direction on the field that a stick direction drives a robot in. */
export function driveDirection(fieldRelative: boolean, heading: number, stick: number): number {
  return wrap(fieldRelative ? stick : heading + stick)
}

/** A direction on the field as the robot has it: how much of it is forward and how much is to its left. */
export function asRobotSpeeds(direction: number, heading: number): { forward: number; left: number } {
  const angle = (direction - heading) * RADIANS
  return { forward: Math.cos(angle), left: Math.sin(angle) }
}

/** A point on the screen at a distance in a direction, where up is 0 and x grows to the right. */
export function onScreen(direction: number, distance: number): { x: number; y: number } {
  return { x: -Math.sin(direction * RADIANS) * distance, y: -Math.cos(direction * RADIANS) * distance }
}

export const DRIVE = { distance: 2, topSpeed: 2.5, reaction: 0.2, seconds: 5, close: 0.04, step: 0.02 }

export interface DriveRun {
  /** The distance driven at each step, in meters. */
  positions: number[]
  outcome: 'creeps' | 'stops' | 'overshoots'
  /** How far past the target it went, in meters. */
  past: number
  /** When it came close to the target and stayed there. Undefined when time ran out. */
  settled?: number
}

/** Drives to a target with speed = error * kP, on a robot that takes a moment to reach the speed it is told. */
export function driveToTarget(kP: number): DriveRun {
  const { distance, topSpeed, reaction, seconds, close, step } = DRIVE
  const positions = [0]
  let position = 0
  let speed = 0
  let settled: number | undefined
  for (let i = 1; i <= Math.round(seconds / step); i++) {
    const wanted = Math.max(-topSpeed, Math.min(topSpeed, (distance - position) * kP))
    speed += ((wanted - speed) * step) / reaction
    position += speed * step
    positions.push(position)
    if (Math.abs(distance - position) > close) settled = undefined
    else settled ??= i * step
  }
  const past = Math.max(0, Math.max(...positions) - distance)
  return { positions, past, settled, outcome: past > close ? 'overshoots' : settled !== undefined && settled <= seconds * 0.8 ? 'stops' : 'creeps' }
}

/** Wheel directions of front left, front right, back left and back right: along the robot, and pointing at its middle. */
export const STRAIGHT = [0, 0, 0, 0]
export const CROSSED = [45, -45, -45, 45]

/**
 * How far a push moves a robot. A wheel rolls along its direction and grips across it, so the robot moves only in a
 * direction that every wheel can roll in.
 */
export function slide(push: number, wheels: number[]): { direction: number; amount: number } {
  const parallel = wheels.every((wheel) => Math.abs(Math.sin((wheel - wheels[0]) * RADIANS)) < 1e-6)
  const along = Math.cos((push - wheels[0]) * RADIANS)
  if (!parallel || Math.abs(along) < 1e-6) return { direction: push, amount: 0 }
  return { direction: wrap(along > 0 ? wheels[0] : wheels[0] + 180), amount: Math.abs(along) }
}

export const totalSeconds = (steps: TimelineStep[]): number => steps.reduce((sum, step) => sum + step.seconds, 0)

/** Which step runs at a time, and the time at which it started. The last one stays when the time is over. */
export function stepAt(steps: TimelineStep[], time: number): { index: number; start: number } {
  let start = 0
  for (let index = 0; index < steps.length - 1; index++) {
    if (time < start + steps[index].seconds) return { index, start }
    start += steps[index].seconds
  }
  return { index: steps.length - 1, start }
}
