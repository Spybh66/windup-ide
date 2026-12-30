// The KitBot's fuel mechanism from its side, with the front on the right. Simplified, and not to scale. A roller with
// positive volts turns clockwise here. No browser imports, so Node tests can load it.

export interface Point {
  x: number
  y: number
}

export interface Roller extends Point {
  radius: number
  motor: 'launcher' | 'feeder'
}

export const SIZE = { width: 240, height: 168 }
export const FLOOR = 150
export const FUEL_RADIUS = 7

/** One motor turns the launcher roller and the intake roller. */
export const ROLLERS: Record<'launcher' | 'intake' | 'feeder', Roller> = {
  launcher: { x: 206, y: 64, radius: 15, motor: 'launcher' },
  intake: { x: 206, y: 116, radius: 13, motor: 'launcher' },
  feeder: { x: 160, y: 98, radius: 15, motor: 'feeder' }
}

/** Points on a circle around a roller, for fuel that rolls along it. Degrees clockwise from its right side. */
function around({ x, y, radius }: Roller, from: number, to: number): Point[] {
  return Array.from({ length: 9 }, (_, i) => {
    const angle = ((from + ((to - from) * i) / 8) * Math.PI) / 180
    return { x: x + Math.cos(angle) * (radius + FUEL_RADIUS), y: y + Math.sin(angle) * (radius + FUEL_RADIUS) }
  })
}

const { launcher, intake, feeder } = ROLLERS
// From the floor under the intake roller, up between it and the feeder, and over the feeder
const IN: Point[] = [{ x: 252, y: FLOOR - FUEL_RADIUS }, { x: 224, y: FLOOR - FUEL_RADIUS }, ...around(intake, 90, 180), ...around(feeder, 0, -90)]
// Over the feeder, up the launcher's back, and off it toward the front
const OUT: Point[] = [{ x: feeder.x, y: feeder.y - feeder.radius - FUEL_RADIUS }, { x: 175, y: 75 }, ...around(launcher, 180, 208), { x: 219, y: -8 }]
const SLOTS: Point[] = [122, 106, 90].map((x) => ({ x, y: 96 - 1.5 - FUEL_RADIUS }))

export interface Flow {
  path: Point[]
  /** Which way each motor turns at a time: 1 is clockwise in the drawing, as with positive volts. */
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
