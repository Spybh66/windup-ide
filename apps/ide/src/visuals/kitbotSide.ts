// The KitBot's fuel mechanism from its side, with the front on the right. The rollers, the ramp and the hopper's floor
// stand where they do in FIRST's CAD model, at 280 for each meter. Fuel is drawn smaller than it is, because the real
// one is squeezed on its way. No browser imports, so Node tests can load it.

export interface Point {
  x: number
  y: number
}

export interface Roller extends Point {
  radius: number
  motor: 'launcher' | 'feeder'
  /** Which way positive volts turn it: 1 is clockwise in the drawing. Gears turn the launcher and the feeder the other way. */
  turns: 1 | -1
}

export const SIZE = { width: 240, height: 168 }
export const FLOOR = 150
export const FUEL_RADIUS = 10

/** One motor turns the launcher roller and both intake rollers. */
export const ROLLERS: Record<'launcher' | 'feeder' | 'intake' | 'upperIntake', Roller> = {
  launcher: { x: 136, y: 30, radius: 14, motor: 'launcher', turns: -1 },
  feeder: { x: 128, y: 63, radius: 11, motor: 'feeder', turns: -1 },
  intake: { x: 181, y: 105, radius: 10, motor: 'launcher', turns: 1 },
  upperIntake: { x: 170, y: 86, radius: 10, motor: 'launcher', turns: 1 }
}

/** Where the hopper's floor is at its back and at its front. Fuel rolls down it to the feeder. */
export const HOPPER: readonly [Point, Point] = [{ x: 13, y: 72 }, { x: 135, y: 111 }]

/** Points on a circle around a roller, for fuel that rolls along it. Degrees clockwise from its right side. */
function around({ x, y, radius }: Roller, from: number, to: number): Point[] {
  return Array.from({ length: 9 }, (_, i) => {
    const angle = ((from + ((to - from) * i) / 8) * Math.PI) / 180
    return { x: x + Math.cos(angle) * (radius + FUEL_RADIUS), y: y + Math.sin(angle) * (radius + FUEL_RADIUS) }
  })
}

const { launcher, intake, feeder } = ROLLERS
// From the floor under the intake roller, up the ramp, and under the feeder into the hopper
const IN: Point[] = [{ x: 252, y: FLOOR - FUEL_RADIUS }, { x: 207, y: FLOOR - FUEL_RADIUS }, ...around(intake, 116, 135), ...around(feeder, 60, 100)]
// Under the feeder, up between it and the upper intake roller, and out between the launcher and the hood
const OUT: Point[] = [...around(feeder, 100, -10), ...around(launcher, 40, -10), { x: 166, y: 8 }, { x: 176, y: -14 }]
const SLOTS: Point[] = [104, 82, 60].map((x) => {
  const [back, front] = HOPPER
  return { x, y: back.y + ((x - back.x) / (front.x - back.x)) * (front.y - back.y) - 1.5 - FUEL_RADIUS }
})

export interface Flow {
  path: Point[]
  /** Which way each motor turns at a time: 1 as with positive volts. */
  launcher: 1 | -1
  feeder(time: number): 1 | -1
  /** Seconds before the first fuel moves. */
  wait: number
  /** Whether fuel starts in the hopper. */
  leaves: boolean
}

export const FLOW_SECONDS = 5
export const SPIN_UP_SECONDS = 1

export const FLOWS: Record<'intake' | 'launch' | 'eject', Flow> = {
  intake: { path: IN, launcher: 1, feeder: () => -1, wait: 0.2, leaves: false },
  launch: { path: OUT, launcher: 1, feeder: (time) => (time < SPIN_UP_SECONDS ? -1 : 1), wait: SPIN_UP_SECONDS, leaves: true },
  eject: { path: [...IN].reverse(), launcher: -1, feeder: () => 1, wait: 0.2, leaves: true }
}

/** The point a part of the way along a path, from 0 to 1. */
export function along(path: Point[], part: number): Point {
  const lengths = path.slice(1).map((to, i) => Math.hypot(to.x - path[i].x, to.y - path[i].y))
  let left = part * lengths.reduce((sum, length) => sum + length, 0)
  for (let i = 0; i < lengths.length; i++) {
    if (left <= lengths[i]) {
      const share = lengths[i] ? left / lengths[i] : 0
      return { x: path[i].x + (path[i + 1].x - path[i].x) * share, y: path[i].y + (path[i + 1].y - path[i].y) * share }
    }
    left -= lengths[i]
  }
  return path[path.length - 1]
}

/** Where each piece of fuel is at a time. Fuel comes to rest in the hopper, or waits in it. */
export function fuelAt({ path, wait, leaves }: Flow, time: number): Point[] {
  return SLOTS.map((_, i) => {
    // The first to leave is the one nearest the rollers, and the first to come in goes farthest
    const slot = SLOTS[leaves ? i : SLOTS.length - 1 - i]
    return along(leaves ? [slot, ...path] : [...path, slot], Math.min(1, Math.max(0, (time - wait - i * 0.8) / 1.6)))
  })
}
