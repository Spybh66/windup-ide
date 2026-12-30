// Fuel on the simulated field: collecting, launching, scoring and staying inside the walls.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { CAPACITY, FIELD, FieldFuel, HUBS, PRELOAD, RADIUS } from '../src/fieldfuel/core.ts'

const OFF = { launcherVolts: 0, launcherRotationsPerSecond: 0, feederVolts: 0 }
// The KitBot lessons' voltages, and the launcher's speed at them
const INTAKE = { launcherVolts: 10, launcherRotationsPerSecond: 74, feederVolts: -12 }
const LAUNCH = { launcherVolts: 10.6, launcherRotationsPerSecond: 78, feederVolts: 9 }
const EJECT = { launcherVolts: -10, launcherRotationsPerSecond: -74, feederVolts: 12 }
const run = (fuel, seconds, pose, rollers) => {
  for (let t = 0; t < seconds; t += 0.05) fuel.update(0.05, typeof pose === 'function' ? pose(t) : pose, rollers)
}
const count = (fuel) => fuel.positions().length / 3 + fuel.held
const away = { x: 2, y: 1, heading: 0 }

test('a robot that does nothing leaves the field alone', () => {
  const fuel = new FieldFuel()
  assert.equal(fuel.held, PRELOAD)
  assert.equal(fuel.update(0.05, away, OFF), false)
  assert.equal(fuel.update(0.05, undefined, OFF), false)
})

test('the intake fills the hopper from what is in front of it', () => {
  const fuel = new FieldFuel()
  const total = count(fuel)
  // Up to the block at the center line from the blue side
  const drive = (t) => ({ x: 5.8 + Math.min(t, 3), y: 4.0, heading: 0 })
  run(fuel, 4, drive, INTAKE)
  assert.equal(fuel.held, CAPACITY)
  assert.equal(count(fuel), total, 'no piece is lost or made')
  // Rollers that are off push fuel and take none
  const other = new FieldFuel()
  run(other, 4, drive, OFF)
  assert.equal(other.held, PRELOAD)
})

test('a launch from about 4 m scores in the hub it faces', () => {
  const fuel = new FieldFuel()
  const total = count(fuel)
  run(fuel, 4, { x: HUBS.blue.x - 4, y: HUBS.blue.y, heading: 0 }, LAUNCH)
  assert.equal(fuel.held, 0)
  assert.ok(fuel.scored.blue >= PRELOAD / 2, `scored ${fuel.scored.blue}`)
  assert.equal(fuel.scored.red, 0)
  assert.equal(count(fuel), total)
  // The red hub, from the red side
  const red = new FieldFuel()
  run(red, 4, { x: HUBS.red.x + 4, y: HUBS.red.y, heading: Math.PI }, LAUNCH)
  assert.ok(red.scored.red >= PRELOAD / 2 && red.scored.blue === 0)
})

test('a slow launcher and a robot that faces away miss', () => {
  const slow = new FieldFuel()
  run(slow, 4, { x: HUBS.blue.x - 4, y: HUBS.blue.y, heading: 0 }, { ...LAUNCH, launcherRotationsPerSecond: 20 })
  assert.deepEqual([slow.held, slow.scored.blue], [0, 0])
  const turned = new FieldFuel()
  run(turned, 4, { x: HUBS.blue.x - 4, y: HUBS.blue.y, heading: Math.PI }, LAUNCH)
  assert.equal(turned.scored.blue, 0)
})

test('eject puts fuel on the floor', () => {
  const fuel = new FieldFuel()
  run(fuel, 3, away, EJECT)
  assert.deepEqual([fuel.held, fuel.scored.blue], [0, 0])
})

test('fuel comes to rest inside the field', () => {
  const fuel = new FieldFuel()
  run(fuel, 2, { x: 15.8, y: 7.5, heading: 0.6 }, LAUNCH)
  run(fuel, 12, away, OFF)
  assert.equal(fuel.update(0.05, away, OFF), false, 'everything has stopped')
  const at = fuel.positions()
  for (let i = 0; i < at.length; i += 3) {
    assert.ok(at[i] >= RADIUS && at[i] <= FIELD.length - RADIUS && at[i + 1] >= RADIUS && at[i + 1] <= FIELD.width - RADIUS && at[i + 2] === RADIUS)
  }
})
