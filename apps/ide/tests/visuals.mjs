// The numbers behind the lesson visuals.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { decodeWheels, drawnTurns, readRobot, readRollers } from '../src/visuals/live.ts'
import { FLOWS, FLOW_SECONDS, FUEL_RADIUS, ROLLERS, along, fuelAt } from '../src/visuals/kitbotSide.ts'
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

const topic = (name, type, value) => [name, { name, type, value }]
const doubles = (...values) => new Uint8Array(Float64Array.from(values).buffer)

test('the live robot comes from its pose and its wheels', () => {
  const topics = new Map([
    topic('/AdvantageKit/RealOutputs/Odometry/EstimatedPose', 'struct:Pose2d', doubles(2, 3, Math.PI / 2)),
    topic('/AdvantageKit/RealOutputs/SwerveStates/Measured', 'struct:SwerveModuleVelocity[]', doubles(1.5, Math.PI, -2, 0))
  ])
  assert.deepEqual(readRobot(topics), { x: 2, y: 3, degrees: 90, wheels: [{ speed: 1.5, degrees: 180 }, { speed: -2, degrees: 0 }] })
  assert.equal(readRobot(new Map()), undefined)
  assert.equal(readRobot(new Map([topic('/AdvantageKit/RealOutputs/Odometry/EstimatedPose', 'struct:Pose2d', doubles(1))])), undefined)
  assert.equal(decodeWheels({ type: 'double[]', value: doubles(1, 2) }), undefined)
})

test('the live rollers need both motors', () => {
  const volts = [topic('/AdvantageKit/Fuel/Launcher/Volts', 'double', 10), topic('/AdvantageKit/Fuel/Feeder/Volts', 'double', -12)]
  assert.equal(readRollers(new Map(volts.slice(0, 1))), undefined)
  assert.deepEqual(readRollers(new Map([...volts, topic('/AdvantageKit/Fuel/Feeder/VelocityRotationsPerSecond', 'double', -40)])), { launcherVolts: 10, feederVolts: -12, launcherRotationsPerSecond: 0, feederRotationsPerSecond: -40 })
  // A program that works the numbers out itself logs them as outputs
  const outputs = [topic('/AdvantageKit/RealOutputs/Fuel/Launcher/Volts', 'double', 9), topic('/AdvantageKit/RealOutputs/Fuel/Feeder/Volts', 'double', 8)]
  assert.deepEqual(readRollers(new Map(outputs)), { launcherVolts: 9, feederVolts: 8, launcherRotationsPerSecond: 0, feederRotationsPerSecond: 0 })
  assert.deepEqual([0, 0.1, 40, -40, 500].map(drawnTurns), [0, 0, 1.3, -1.3, 1.5])
})

test('rollers turn the way the fuel that touches them goes', () => {
  for (const [name, flow] of Object.entries(FLOWS)) {
    let touched = 0
    for (let part = 0; part < 1; part += 0.002) {
      const [from, to] = [along(flow.path, part), along(flow.path, part + 0.002)]
      for (const roller of Object.values(ROLLERS)) {
        const [x, y] = [from.x - roller.x, from.y - roller.y]
        const gap = Math.hypot(x, y) - roller.radius - FUEL_RADIUS
        assert.ok(gap > -0.5, `${name}: fuel goes through a roller by ${gap}`)
        if (gap > 0.05) continue
        touched++
        // Clockwise on a screen, the surface at x, y moves toward -y, x
        const turns = roller.motor === 'launcher' ? flow.launcher : flow.feeder(FLOW_SECONDS)
        assert.ok(turns * roller.turns * (-y * (to.x - from.x) + x * (to.y - from.y)) > 0, `${name}: ${roller.motor} turns against the fuel`)
      }
    }
    assert.ok(touched > 20, name)
  }
  // Holding fuel back while the launcher spins up
  assert.equal(FLOWS.launch.feeder(0.5), -1)
  assert.deepEqual(fuelAt(FLOWS.launch, 0.9), fuelAt(FLOWS.launch, 0))
})

test('fuel ends in the hopper after intake, and outside after launch and eject', () => {
  const inHopper = ({ x }) => x < 130
  assert.ok(fuelAt(FLOWS.intake, FLOW_SECONDS).every(inHopper))
  assert.ok(fuelAt(FLOWS.launch, FLOW_SECONDS).every(({ y }) => y < 0))
  assert.ok(fuelAt(FLOWS.eject, FLOW_SECONDS).every(({ x }) => x > 240))
})
