// The numbers behind the lesson visuals.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { CROSSED, DRIVE, STRAIGHT, asRobotSpeeds, driveDirection, driveToTarget, onScreen, slide, stepAt, totalSeconds, wrap } from '../src/visuals/math.ts'

const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} is not ${expected}`)

test('directions', () => {
  assert.deepEqual([190, -190, 180, -180, 720].map(wrap), [-170, 170, 180, 180, 0])
  // Turned left, a robot-relative push forward goes left. Field-relative it goes away from the driver
  assert.equal(driveDirection(false, 90, 0), 90)
  assert.equal(driveDirection(true, 90, 0), 0)
  // Away from the driver is to the right of a robot that faces left
  const speeds = asRobotSpeeds(0, 90)
  near(speeds.forward, 0)
  near(speeds.left, -1)
  const left = onScreen(90, 10)
  near(left.x, -10)
  near(left.y, 0)
})

test('kP makes the robot creep, stop or overshoot', () => {
  const outcomes = [0.3, 0.6, 1, 1.4, 3, 6].map((kP) => driveToTarget(kP).outcome)
  assert.deepEqual(outcomes, ['creeps', 'creeps', 'stops', 'stops', 'overshoots', 'overshoots'])
  assert.ok(driveToTarget(6).past > driveToTarget(3).past)
  const run = driveToTarget(1)
  assert.equal(run.positions.length, DRIVE.seconds / DRIVE.step + 1)
  assert.ok(Math.abs(run.positions.at(-1) - DRIVE.distance) < DRIVE.close)
})

test('straight wheels roll and crossed wheels hold', () => {
  assert.equal(slide(0, STRAIGHT).amount, 1)
  assert.equal(slide(90, STRAIGHT).amount, 0)
  assert.deepEqual(slide(180, STRAIGHT), { direction: 180, amount: 1 })
  near(slide(60, STRAIGHT).amount, 0.5)
  for (let push = -180; push <= 180; push += 15) assert.equal(slide(push, CROSSED).amount, 0)
  // Opposite directions are the same to a wheel
  assert.equal(slide(0, [0, 180, 0, 180]).amount, 1)
})

test('the step of a timeline at a time', () => {
  const steps = [{ name: 'A', seconds: 1, does: '' }, { name: 'B', seconds: 2, does: '' }]
  assert.equal(totalSeconds(steps), 3)
  assert.deepEqual([0, 0.9, 1, 2.9, 3, 9].map((t) => stepAt(steps, t).index), [0, 0, 1, 1, 1, 1])
  assert.equal(stepAt(steps, 2).start, 1)
})
