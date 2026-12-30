// A simplified KitBot of boxes and cylinders. Where the wheels are comes from the lessons' TunerConstants, and the rest
// is about right. A real model can take its place: anything that fills in RobotModel, such as a file made from CAD with
// a mesh for each part. No browser imports, so Node tests can load it.
import type { KitbotPart } from '@frc-dev-wasm/learn'
import { box, cylinder, type Triangles } from './solid.ts'

export interface ModelPart {
  name: string
  does: string
  color: 'orange' | 'blue' | 'green' | 'gray' | 'dark'
  mesh: Triangles
  /** How the part is found in the code. */
  code?: {
    /** Matches the Robot Map's "<mechanism> <device>". */
    device?: RegExp
    /** Matches a constant that holds its port, for when no device is made from it yet. */
    constant?: RegExp
    /** The class of the mechanism it belongs to. */
    mechanism?: string
  }
}

export interface RobotModel {
  /** Said below the drawing. */
  note: string
  parts: Record<KitbotPart, ModelPart>
}

const WIDE = 0.52
const MODULE = 0.2794

const FUEL = { mechanism: 'Fuel' }
const LAUNCHER = { ...FUEL, device: /^Fuel .*launcher/i, constant: /^LAUNCHER(_MOTOR)?(_ID|_PORT)?$/i }
const FEEDER = { ...FUEL, device: /^Fuel .*feeder/i, constant: /^FEEDER(_MOTOR)?(_ID|_PORT)?$/i }

function corner<C extends 'front-left' | 'front-right' | 'back-left' | 'back-right'>(id: C, x: number, y: number) {
  const [end, side] = id.split('-')
  const name = `${end[0].toUpperCase()}${end.slice(1)} ${side}`
  // The motors stand on the inside of the wheel
  const inside = y - Math.sign(y) * 0.075
  const code = (device: string) => ({ mechanism: 'Drive', device: new RegExp(`^Drive ${name} ${device}$`, 'i') })
  return {
    [`${id}-wheel`]: { name: `${name} wheel`, does: 'Rolls the robot along. Its module can point it in any direction.', color: 'dark', mesh: cylinder([x, y, 0.05], 'y', 0.05, 0.035), code: { mechanism: 'Drive' } },
    [`${id}-drive-motor`]: { name: `${name} drive motor`, does: 'Spins the wheel.', color: 'green', mesh: cylinder([x + 0.035, inside, 0.2], 'z', 0.03, 0.11), code: code('drive motor') },
    [`${id}-steer-motor`]: { name: `${name} steer motor`, does: 'Turns the wheel to point in another direction.', color: 'green', mesh: cylinder([x - 0.035, inside, 0.2], 'z', 0.03, 0.11), code: code('steer motor') },
    [`${id}-encoder`]: { name: `${name} encoder`, does: 'Measures which way the wheel points.', color: 'orange', mesh: cylinder([x, y, 0.16], 'z', 0.022, 0.03), code: code('encoder') }
  } as Record<`${C}-${'wheel' | 'drive-motor' | 'steer-motor' | 'encoder'}`, ModelPart>
}

export const KITBOT: RobotModel = {
  note: 'A simplified model, not the exact shape of your robot.',
  parts: {
    launcher: { name: 'Launcher roller', does: 'Spins fast and throws fuel out at the front.', color: 'orange', mesh: cylinder([0.31, 0, 0.44], 'y', 0.045, WIDE), code: LAUNCHER },
    intake: { name: 'Intake roller', does: 'Pulls fuel in off the floor. The launcher motor turns it.', color: 'orange', mesh: cylinder([0.31, 0, 0.2], 'y', 0.035, WIDE), code: LAUNCHER },
    feeder: { name: 'Feeder roller', does: 'Turning one way it carries fuel up into the hopper, turning the other way it pushes fuel into the launcher.', color: 'blue', mesh: cylinder([0.2, 0, 0.31], 'y', 0.04, WIDE), code: FEEDER },
    'launcher-motor': { name: 'Launcher motor', does: 'Turns the launcher roller and the intake roller.', color: 'green', mesh: cylinder([0.31, -0.35, 0.44], 'y', 0.035, 0.1), code: LAUNCHER },
    'feeder-motor': { name: 'Feeder motor', does: 'Turns the feeder roller.', color: 'green', mesh: cylinder([0.2, 0.35, 0.31], 'y', 0.035, 0.1), code: FEEDER },
    hopper: {
      name: 'Hopper',
      does: 'The open box where fuel waits.',
      color: 'gray',
      mesh: [...box([-0.1, 0, 0.3], [0.44, WIDE, 0.01]), ...box([-0.32, 0, 0.44], [0.01, WIDE, 0.28]), ...[1, -1].flatMap((side) => box([-0.1, side * (WIDE / 2), 0.44], [0.44, 0.01, 0.28]))]
    },
    frame: {
      name: 'Frame',
      does: 'Holds everything together.',
      color: 'gray',
      mesh: [
        ...box([0, 0, 0.125], [0.66, 0.5, 0.01]),
        ...[1, -1].flatMap((side) => [...box([side * 0.345, 0, 0.12], [0.03, 0.72, 0.05]), ...box([0, side * 0.345, 0.12], [0.66, 0.03, 0.05]), ...box([0.31, side * 0.285, 0.31], [0.03, 0.02, 0.36]), ...box([0.2, side * 0.285, 0.24], [0.03, 0.02, 0.2]), ...box([-0.3, side * 0.285, 0.31], [0.03, 0.02, 0.36])])
      ]
    },
    gyro: { name: 'Gyro', does: 'Measures which way the robot faces.', color: 'orange', mesh: box([0, 0, 0.15], [0.07, 0.07, 0.03]), code: { mechanism: 'Drive', device: /^Drive .*(pigeon|gyro|imu)/i } },
    ...corner('front-left', MODULE, MODULE),
    ...corner('front-right', MODULE, -MODULE),
    ...corner('back-left', -MODULE, MODULE),
    ...corner('back-right', -MODULE, -MODULE)
  }
}
