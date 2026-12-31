// Fuel, the 2026 game piece, on the simulated field: where each piece is, what the robot's rollers do to it, and what
// lands in a hub. Positions are in meters from the blue corner, as WPILib counts them. It is a teaching aid, not a
// physics engine: pieces do not touch each other, and the robot is a square that pushes them.
// No browser or vscode imports, so Node tests can load it.

export interface Pose {
  x: number
  y: number
  /** Radians, counterclockwise. */
  heading: number
}

/** What the robot program reports about its fuel mechanism, laid out as the KitBot's: two rollers at the front. */
export interface Rollers {
  launcherVolts: number
  launcherRotationsPerSecond: number
  feederVolts: number
}

interface Piece {
  x: number
  y: number
  z: number
  vx: number
  vy: number
  vz: number
}

export const FIELD = { length: 16.541, width: 8.069 }
/** The hubs' centers, halfway between the AprilTags on their sides. */
/**
 * Where a robot program's x 0, y 0 is, counted as this file counts: from the blue corner. Programs in this IDE measure
 * from the middle of the field, which is also what AdvantageScope is set to (`center-red` in advantageScopeView.ts).
 */
export const ORIGIN = { x: FIELD.length / 2, y: FIELD.width / 2 }
export const HUBS = { blue: { x: 4.626, y: 4.035 }, red: { x: 11.915, y: 4.035 } }
const HUB_HALF = 0.6
const HUB_TOP = 1.83
const HUB_OPENING = 0.53
export const RADIUS = 0.075

// The robot, with its bumpers
const ROBOT_HALF = 0.42
const ROBOT_TOP = 0.5
const INTAKE = { reach: 0.65, halfWidth: 0.32 }
export const CAPACITY = 30
export const PRELOAD = 8
const INTAKE_SECONDS = 0.05
const RELEASE_SECONDS = 0.12
const LAUNCH = { forward: 0.25, height: 0.6, angle: (62 * Math.PI) / 180 }
// Meters a piece leaves at per turn of the launcher. It slips on the roller. At the KitBot's launch voltage this
// scores from 4 to 4.5 m.
const METERS_PER_ROTATION = 0.095
// Below this a roller only holds fuel
const MOVING_VOLTS = 1

const GRAVITY = 9.81
const BOUNCE = 0.45
const ROLLING = 1.2
const STEP = 0.01

/**
 * What the rollers do with fuel. The launcher roller pulls it in either way. The feeder sends it to the hopper, or up
 * into the launcher.
 */
export function fuelFlow({ launcherVolts, feederVolts }: Omit<Rollers, 'launcherRotationsPerSecond'>): 'intake' | 'launch' | 'eject' | undefined {
  if (launcherVolts > MOVING_VOLTS && feederVolts < -MOVING_VOLTS) return 'intake'
  if (launcherVolts > MOVING_VOLTS && feederVolts > MOVING_VOLTS) return 'launch'
  if (launcherVolts < -MOVING_VOLTS && feederVolts > MOVING_VOLTS) return 'eject'
  return undefined
}

/** Where fuel lies when a match starts: a block over the center line and a small one at each depot. */
function startingPieces(): Piece[] {
  const pieces: Piece[] = []
  const block = (x: number, y: number, columns: number, rows: number) => {
    for (let i = 0; i < columns; i++) for (let j = 0; j < rows; j++) pieces.push({ x: x + (i - (columns - 1) / 2) * 0.17, y: y + (j - (rows - 1) / 2) * 0.17, z: RADIUS, vx: 0, vy: 0, vz: 0 })
  }
  block(FIELD.length / 2, FIELD.width / 2, 8, 20)
  block(0.35, 5.95, 4, 6)
  block(FIELD.length - 0.35, FIELD.width - 5.95, 4, 6)
  return pieces
}

export class FieldFuel {
  private pieces = startingPieces()
  private pose: Pose | undefined
  private wait = 0
  // The same run gives the same field, so a lesson's result can be repeated
  private seed = 2026
  held = PRELOAD
  readonly scored = { blue: 0, red: 0 }

  private random(): number {
    this.seed = (this.seed * 48271) % 2147483647
    return this.seed / 2147483647
  }

  /** Every piece on the field or in the air, as x, y, z triples. Those inside the robot are not among them. */
  positions(): number[] {
    return this.pieces.flatMap(({ x, y, z }) => [x, y, z])
  }

  /** Moves everything on by some seconds, with the robot at `pose`. Returns true when anything changed. */
  update(seconds: number, pose: Pose | undefined, rollers: Rollers): boolean {
    const dt = Math.min(seconds, 0.25)
    if (dt <= 0) return false
    const before = this.pose ?? pose
    const speed = pose && before ? { x: (pose.x - before.x) / dt, y: (pose.y - before.y) / dt } : { x: 0, y: 0 }
    this.pose = pose
    let changed = false
    if (pose) changed = this.robot(dt, pose, Math.hypot(speed.x, speed.y) < 8 ? speed : { x: 0, y: 0 }, rollers)
    const landed: Piece[] = []
    for (const piece of this.pieces) if (this.move(piece, dt)) landed.push(piece)
    for (const piece of landed) this.score(piece)
    return changed || landed.length > 0 || this.pieces.some((piece) => piece.vx !== 0 || piece.vy !== 0 || piece.z > RADIUS)
  }

  private robot(dt: number, pose: Pose, speed: { x: number; y: number }, rollers: Rollers): boolean {
    const cos = Math.cos(pose.heading)
    const sin = Math.sin(pose.heading)
    const toField = (forward: number, left: number) => ({ x: pose.x + forward * cos - left * sin, y: pose.y + forward * sin + left * cos })
    const toRobot = (piece: Piece) => ({ forward: (piece.x - pose.x) * cos + (piece.y - pose.y) * sin, left: -(piece.x - pose.x) * sin + (piece.y - pose.y) * cos })
    this.wait = Math.max(0, this.wait - dt)
    let changed = false

    const flow = fuelFlow(rollers)
    const launch = flow === 'launch'

    if (flow === 'intake' && this.held < CAPACITY && this.wait === 0) {
      const at = this.pieces.findIndex((piece) => {
        const { forward, left } = toRobot(piece)
        return piece.z < 0.3 && forward > 0 && forward < INTAKE.reach && Math.abs(left) < INTAKE.halfWidth
      })
      if (at >= 0) {
        this.pieces.splice(at, 1)
        this.held++
        this.wait = INTAKE_SECONDS
        changed = true
      }
    }
    if ((launch || flow === 'eject') && this.held > 0 && this.wait === 0) {
      const across = (this.random() - 0.5) * 0.4
      const start = toField(launch ? LAUNCH.forward : ROBOT_HALF + 0.1, across)
      const exit = launch ? Math.max(0, rollers.launcherRotationsPerSecond) * METERS_PER_ROTATION : 1
      const flat = launch ? exit * Math.cos(LAUNCH.angle) : exit
      this.pieces.push({ ...start, z: launch ? LAUNCH.height : RADIUS, vx: flat * cos + speed.x, vy: flat * sin + speed.y, vz: launch ? exit * Math.sin(LAUNCH.angle) : 0 })
      this.held--
      this.wait = RELEASE_SECONDS
      changed = true
    }

    // Fuel in the robot's way goes to its nearest side and rolls off with it
    for (const piece of this.pieces) {
      if (piece.z > ROBOT_TOP) continue
      const { forward, left } = toRobot(piece)
      const edge = ROBOT_HALF + RADIUS
      if (Math.abs(forward) >= edge || Math.abs(left) >= edge) continue
      const alongForward = edge - Math.abs(forward) < edge - Math.abs(left)
      Object.assign(piece, alongForward ? toField(forward < 0 ? -edge : edge, left) : toField(forward, left < 0 ? -edge : edge), { vx: speed.x, vy: speed.y })
      changed = true
    }
    return changed
  }

  /** Moves one piece. Returns true when it fell into a hub. */
  private move(piece: Piece, dt: number): boolean {
    if (piece.vx === 0 && piece.vy === 0 && piece.vz === 0 && piece.z <= RADIUS) {
      this.contain(piece)
      return false
    }
    for (let left = dt; left > 1e-9; left -= STEP) {
      const step = Math.min(STEP, left)
      const above = piece.z
      piece.x += piece.vx * step
      piece.y += piece.vy * step
      if (piece.z > RADIUS || piece.vz > 0) {
        piece.vz -= GRAVITY * step
        piece.z += piece.vz * step
        if (piece.z <= RADIUS) {
          piece.z = RADIUS
          piece.vz = piece.vz < -0.8 ? -piece.vz * BOUNCE : 0
          piece.vx *= 0.8
          piece.vy *= 0.8
        }
      } else {
        const speed = Math.hypot(piece.vx, piece.vy)
        const scale = Math.max(0, speed - ROLLING * step) / (speed || 1)
        piece.vx *= scale
        piece.vy *= scale
      }
      for (const hub of Object.values(HUBS)) {
        const x = piece.x - hub.x
        const y = piece.y - hub.y
        if (above >= HUB_TOP && piece.z < HUB_TOP && Math.hypot(x, y) < HUB_OPENING) return true
        if (piece.z >= HUB_TOP || Math.abs(x) >= HUB_HALF || Math.abs(y) >= HUB_HALF) continue
        // Off the nearest side of the hub
        if (Math.abs(x) > Math.abs(y)) {
          piece.x = hub.x + Math.sign(x) * HUB_HALF
          piece.vx *= -BOUNCE
        } else {
          piece.y = hub.y + Math.sign(y || 1) * HUB_HALF
          piece.vy *= -BOUNCE
        }
      }
      this.contain(piece)
    }
    return false
  }

  private contain(piece: Piece): void {
    if (piece.x < RADIUS || piece.x > FIELD.length - RADIUS) {
      piece.x = Math.min(FIELD.length - RADIUS, Math.max(RADIUS, piece.x))
      piece.vx *= -BOUNCE
    }
    if (piece.y < RADIUS || piece.y > FIELD.width - RADIUS) {
      piece.y = Math.min(FIELD.width - RADIUS, Math.max(RADIUS, piece.y))
      piece.vy *= -BOUNCE
    }
  }

  /** Counts a piece, which the hub gives back toward the middle of the field. */
  private score(piece: Piece): void {
    const hub = piece.x < FIELD.length / 2 ? 'blue' : 'red'
    this.scored[hub]++
    const toMiddle = hub === 'blue' ? 1 : -1
    Object.assign(piece, { x: HUBS[hub].x + toMiddle * (HUB_HALF + 0.1), y: HUBS[hub].y + (this.random() - 0.5) * 0.8, z: RADIUS, vx: toMiddle * (1.5 + this.random()), vy: this.random() - 0.5, vz: 0 })
  }
}
