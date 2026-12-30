// The 3D model of the lesson visuals: its solids, its camera, and where its parts are in the code.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { KITBOT_PARTS } from '@frc-dev-wasm/learn'
import { readProject } from '../src/robotmap/project.ts'
import { KITBOT } from '../src/visuals/kitbotModel.ts'
import { partCode } from '../src/visuals/partCode.ts'
import { box, camera, cylinder, normals, pick, project } from '../src/visuals/solid.ts'

test('every triangle of a solid faces out', () => {
  for (const solid of [box([1, 2, 3], [1, 2, 4]), ...['x', 'y', 'z'].map((axis) => cylinder([1, 2, 3], axis, 1, 2))]) {
    const facing = normals(solid)
    assert.equal(facing.length, solid.length)
    for (let i = 0; i < solid.length; i += 9) {
      const middle = [0, 1, 2].map((j) => (solid[i + j] + solid[i + 3 + j] + solid[i + 6 + j]) / 3 - [1, 2, 3][j])
      assert.ok(middle[0] * facing[i] + middle[1] * facing[i + 1] + middle[2] * facing[i + 2] > 0)
    }
  }
})

test('the camera turns around the robot', () => {
  const front = camera({ turn: 0, tilt: 0, aspect: 1 })
  // From the front the robot's left is on the right of the picture, up is up, and the front is nearer
  const [x, y] = project(front, [0, 0.2, 0.5])
  assert.ok(x > 0 && y > 0)
  assert.ok(project(front, [0.3, 0, 0.3])[2] < project(front, [-0.3, 0, 0.3])[2])
  assert.ok(project(camera({ turn: 90, tilt: 0, aspect: 1 }), [0.3, 0, 0.3])[0] < 0)
  const solids = [box([0.3, 0, 0.27], [0.1, 0.1, 0.1]), box([-0.3, 0, 0.27], [0.1, 0.1, 0.1])]
  assert.equal(pick(front, solids, 0, 0), 0)
  assert.equal(pick(camera({ turn: 180, tilt: 0, aspect: 1 }), solids, 0, 0), 1)
  assert.equal(pick(front, solids, 0.95, 0.95), -1)
})

test('every part has a shape, and the whole robot stays in the picture', () => {
  assert.deepEqual(Object.keys(KITBOT.parts).sort(), [...KITBOT_PARTS].sort())
  for (const { name, does, mesh } of Object.values(KITBOT.parts)) {
    assert.ok(name && does && mesh.length && mesh.length % 9 === 0 && mesh.every(Number.isFinite), name)
    for (let turn = -180; turn < 180; turn += 45) {
      for (const tilt of [0, 25, 85]) {
        const view = camera({ turn, tilt, aspect: 1.2 })
        for (let i = 0; i < mesh.length; i += 3) assert.ok(project(view, mesh.slice(i, i + 3)).every((v) => Math.abs(v) < 1), `${name} at ${turn}, ${tilt}`)
      }
    }
  }
})

const PORTS = ['Ports.java', 'package r; public class Ports {\n  public static final int LAUNCHER = 15;\n}']
const FUEL = ['Fuel.java', 'package r; public class Fuel implements Mechanism { }']

test('a part is found by its device, else its port, else its mechanism', () => {
  const { launcher, feeder, hopper } = KITBOT.parts
  const motor = ['FuelConstants.java', 'package r; public class FuelConstants { static Fuel get() { return new Fuel(new Roller(Ports.LAUNCHER)); } }']
  const roller = ['Roller.java', 'package r; public class Roller { final TalonFX motor; Roller(int id) { motor = new TalonFX(id, new CANBus("rio")); } }']
  const before = readProject([PORTS, FUEL])
  const after = readProject([PORTS, FUEL, motor, roller])
  assert.deepEqual([partCode(launcher.code, before)].map((c) => [c.says, c.line]), [['Port 15. No motor is made with it yet.', 'Ports.java, line 2']])
  assert.match(partCode(launcher.code, after).says, /^TalonFX, CAN 15/)
  assert.deepEqual([partCode(feeder.code, before)].map((c) => [c.says, c.line]), [['Part of Fuel. Its port is not in the code yet.', 'Fuel.java, line 1']])
  assert.equal(partCode(feeder.code, readProject([])).at, undefined)
  assert.match(partCode(hopper.code, before).says, /No code names/)
})
