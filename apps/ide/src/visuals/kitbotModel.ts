// The 2026 KitBot. Its fuel mechanism, hopper and electronics are the ones of FIRST's CAD model, made small by
// scripts/build-kitbot-model.mjs. That model has a tank drive and the lessons drive a swerve, so the swerve is boxes and
// cylinders here, with its wheels where the lessons' TunerConstants put them. No browser imports, so Node tests can load it.
import type { KitbotPart } from '@frc-dev-wasm/learn'
import { box, cylinder, type Triangles } from './solid.ts'

export interface ModelPart {
  name: string
  does: string
  color: 'orange' | 'blue' | 'green' | 'gray' | 'dark'
  /** What is drawn besides the part's shape in the CAD model. */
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

const MODULE = 0.2794

const FUEL = { mechanism: 'Fuel' }
const LAUNCHER = { ...FUEL, device: /^Fuel .*launcher/i, constant: /^LAUNCHER(_MOTOR)?(_ID|_PORT)?$/i }
const FEEDER = { ...FUEL, device: /^Fuel .*feeder/i, constant: /^FEEDER(_MOTOR)?(_ID|_PORT)?$/i }

function corner<C extends 'front-left' | 'front-right' | 'back-left' | 'back-right'>(id: C, x: number, y: number) {
  const [end, side] = id.split('-')
  const name = `${end[0].toUpperCase()}${end.slice(1)} ${side}`
  const code = (device: string) => ({ mechanism: 'Drive', device: new RegExp(`^Drive ${name} ${device}$`, 'i') })
  return {
    [`${id}-wheel`]: { name: `${name} wheel`, does: 'Rolls the robot along. Its module can point it in any direction.', color: 'dark', mesh: cylinder([x, y, 0.05], 'y', 0.05, 0.035), code: { mechanism: 'Drive' } },
    [`${id}-drive-motor`]: { name: `${name} drive motor`, does: 'Spins the wheel.', color: 'green', mesh: cylinder([x + 0.035, y, 0.2], 'z', 0.03, 0.11), code: code('drive motor') },
    [`${id}-steer-motor`]: { name: `${name} steer motor`, does: 'Turns the wheel to point in another direction.', color: 'green', mesh: cylinder([x - 0.035, y, 0.2], 'z', 0.03, 0.11), code: code('steer motor') },
    [`${id}-encoder`]: { name: `${name} encoder`, does: 'Measures which way the wheel points.', color: 'orange', mesh: cylinder([x, y + Math.sign(y) * 0.04, 0.16], 'z', 0.022, 0.03), code: code('encoder') }
  } as Record<`${C}-${'wheel' | 'drive-motor' | 'steer-motor' | 'encoder'}`, ModelPart>
}

export const KITBOT: RobotModel = {
  note: 'The 2026 KitBot from FIRST, on a simplified swerve drive. Bumpers and screws are left out.',
  parts: {
    launcher: { name: 'Launcher roller', does: 'Spins fast and throws fuel up and out at the front.', color: 'orange', mesh: [], code: LAUNCHER },
    intake: { name: 'Intake rollers', does: 'Pull fuel in off the floor. The launcher motor turns them.', color: 'orange', mesh: [], code: LAUNCHER },
    feeder: { name: 'Feeder roller', does: 'Turning one way it carries fuel into the hopper, turning the other way it pushes fuel into the launcher.', color: 'blue', mesh: [], code: FEEDER },
    'launcher-motor': { name: 'Launcher motor', does: 'Turns the launcher roller through gears, and the intake rollers through belts.', color: 'green', mesh: [], code: LAUNCHER },
    'feeder-motor': { name: 'Feeder motor', does: 'Turns the feeder roller through gears.', color: 'green', mesh: [], code: FEEDER },
    hopper: { name: 'Hopper', does: 'The open box where fuel waits.', color: 'gray', mesh: [] },
    frame: {
      name: 'Frame',
      does: 'Holds everything together, with the battery and the electronics.',
      color: 'gray',
      mesh: [1, -1].flatMap((side) => [...box([side * 0.345, 0, 0.12], [0.03, 0.72, 0.05]), ...box([0, side * 0.345, 0.12], [0.66, 0.03, 0.05])])
    },
    gyro: { name: 'Gyro', does: 'Measures which way the robot faces.', color: 'orange', mesh: box([0, 0, 0.15], [0.07, 0.07, 0.03]), code: { mechanism: 'Drive', device: /^Drive .*(pigeon|gyro|imu)/i } },
    ...corner('front-left', MODULE, MODULE),
    ...corner('front-right', MODULE, -MODULE),
    ...corner('back-left', -MODULE, MODULE),
    ...corner('back-right', -MODULE, -MODULE)
  }
}

/** Reads kitbot.bin: a line of JSON, then the corners and the triangles of each part as 16 bit numbers. */
export function readModel(bytes: ArrayBuffer): Partial<Record<KitbotPart, Triangles>> {
  const start = new Uint8Array(bytes).indexOf(10) + 1
  const { units, parts } = JSON.parse(new TextDecoder().decode(bytes.slice(0, start))) as { units: number; parts: { name: KitbotPart; corners: number; triangles: number }[] }
  let at = start
  return Object.fromEntries(
    parts.map(({ name, corners, triangles }) => {
      const places = new Int16Array(bytes, at, corners * 3)
      at += places.byteLength
      const order = new Uint16Array(bytes, at, triangles * 3)
      at += order.byteLength
      return [name, Array.from(order).flatMap((corner) => [places[corner * 3] / units, places[corner * 3 + 1] / units, places[corner * 3 + 2] / units])]
    })
  )
}
