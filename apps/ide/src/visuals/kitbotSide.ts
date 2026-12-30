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

export const SIZE = { width: 240, height: 160 }
export const FLOOR = 150
export const FUEL_RADIUS = 7

/** One motor turns the launcher roller and the intake roller. */
export const ROLLERS: Record<'launcher' | 'intake' | 'feeder', Roller> = {
  launcher: { x: 206, y: 64, radius: 15, motor: 'launcher' },
  intake: { x: 206, y: 116, radius: 13, motor: 'launcher' },
  feeder: { x: 160, y: 98, radius: 15, motor: 'feeder' }
}
