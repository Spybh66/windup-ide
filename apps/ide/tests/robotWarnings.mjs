// The robot warnings: each mistake is found, and the correct code beside it is not.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readRobotMap } from '../src/robotmap/map.ts'
import { readProject } from '../src/robotmap/project.ts'
import { robotWarnings } from '../src/robotmap/warnings.ts'

const ARM = 'class Arm extends SubsystemBase { Command up() { return run(() -> {}); } void set(double v) {} double getAngle() { return 0; } }'
const warn = (files) => {
  const project = readProject(Object.entries(files))
  return robotWarnings(project, readRobotMap(project))
}
const codes = (files) => warn(files).map((w) => w.code)
const inArm = (body) => codes({ 'Arm.java': `class Arm extends SubsystemBase { ${body} }` })
const inCode = (body) => codes({ 'Arm.java': ARM, 'C.java': `class C { Arm arm = new Arm(); C() { ${body} } }` })

test('two devices on one port', () => {
  const [a, b] = warn({ 'Ports.java': 'class Ports { static final int LEFT = 5; static final int RIGHT = 5; }', 'A.java': 'class A { TalonFX l = new TalonFX(Ports.LEFT); TalonFX r = new TalonFX(Ports.RIGHT); }' })
  assert.equal(a.code, 'same-port')
  assert.match(a.message, /^Left and Right \(A\) both use CAN 5\./)
  assert.notEqual(a.at.start, b.at.start)
  assert.deepEqual(inArm('Encoder e = new Encoder(0, 1); DigitalInput d = new DigitalInput(1);'), ['same-port', 'same-port'])
})

test('ports that may have the same number', () => {
  for (const body of [
    'TalonFX m = new TalonFX(5); CANcoder e = new CANcoder(5);',
    'TalonFX m = new TalonFX(5); SparkMax e = new SparkMax(5, MotorType.kBrushless);',
    'TalonFX m = new TalonFX(5, "a"); TalonFX n = new TalonFX(5, "b");',
    'TalonFX m = new TalonFX(5, busA()); TalonFX n = new TalonFX(5, busB());',
    'PWMSparkMax m = new PWMSparkMax(1); DigitalInput d = new DigitalInput(1);',
    'Object get() { return switch (x) { case 1 -> new TalonFX(5); default -> new TalonFX(5); }; }'
  ]) assert.deepEqual(inArm(body), [], body)
})

test('a CAN ID out of range', () => assert.deepEqual(inArm('TalonFX m = new TalonFX(63);'), ['can-id']))

test('waiting in the main loop', () => {
  assert.deepEqual(inArm('public void periodic() { Thread.sleep(20); }'), ['blocks-the-loop'])
  assert.deepEqual(inArm('Command up() { return runOnce(() -> { Timer.delay(1); }); }'), ['blocks-the-loop'])
  assert.deepEqual(inArm('Arm() { new Thread(() -> { Thread.sleep(1000); gyro.reset(); }).start(); }'), [])
  assert.deepEqual(inArm('Arm() { new Thread() { public void run() { Thread.sleep(1000); } }.start(); }'), [])
  assert.deepEqual(codes({ 'Reader.java': 'class Reader extends Thread { public void run() { Thread.sleep(5); } }' }), [])
})

test('loops that hold up the robot', () => {
  assert.deepEqual(inArm('public void periodic() { while (encoder.getDistance() < 5) { motor.set(1); } }'), ['endless-loop'])
  assert.deepEqual(inArm('public void periodic() { while (true) { motor.set(1); } }'), ['endless-loop'])
  assert.deepEqual(inArm('public void periodic() { while (!queue.isEmpty()) { queue.poll(); } while (true) { if (x()) break; } }'), [])
  assert.deepEqual(inArm('Command go() { return run(c -> { while (getAngle() < 5) { motor.set(1); } }).named("Go"); }'), ['endless-loop'])
  assert.deepEqual(inArm('Command go() { return run(c -> { while (getAngle() < 5) { motor.set(1); c.yield(); } }).named("Go"); }'), [])
})

test('a wait holds up the robot, and not before it starts', () => {
  assert.deepEqual(inArm('Arm() { Timer.delay(0.5); }'), [])
  assert.deepEqual(inArm('Arm() { setDefaultCommand(run(() -> Timer.delay(0.5))); }'), ['blocks-the-loop'])
  assert.deepEqual(inArm('public void periodic() { Timer.delay(0.5); }'), ['blocks-the-loop'])
})

test('hardware made in every loop', () => {
  assert.deepEqual(inArm('public void periodic() { new TalonFX(4).set(1); }'), ['new-every-loop'])
  assert.deepEqual(inArm('public void periodic() { setpoint = new Pose2d(1, 2, r); }'), [])
})

test('a command that is made and not run', () => {
  assert.deepEqual(inCode('arm.up();'), ['command-not-run'])
  assert.deepEqual(inCode('if (x) { this.arm.set(1); arm.up(); }'), ['command-not-run'])
  assert.deepEqual(inCode('Command c = arm.up(); arm.up().schedule(); button.onTrue(arm.up()); arm.set(1); c.await(arm.up());'), [])
})

test('a command that does not name its mechanism', () => {
  assert.deepEqual(inCode('button.whileTrue(Commands.run(() -> arm.set(1)));'), ['no-requirement'])
  assert.deepEqual(inCode('button.whileTrue(new RunCommand(() -> arm.set(1)));'), ['no-requirement'])
  assert.deepEqual(inCode('b.whileTrue(Commands.run(() -> arm.set(1), arm)); b.whileTrue(Commands.run(() -> log(arm.getAngle()))); b.onTrue(Commands.runOnce(() -> arm.set(1)));'), [])
  const command = (requirement) => codes({ 'Arm.java': ARM, 'Up.java': `class Up extends Command { private final Arm arm; Up(Arm arm) { this.arm = arm; ${requirement} } public void execute() { arm.set(1); } }` })
  assert.deepEqual(command(''), ['no-requirement'])
  assert.deepEqual(command('addRequirements(arm);'), [])
})

test('buttons that nothing polls', () => {
  const robot = (periodic) => codes({ 'Arm.java': ARM, 'Robot.java': `class Robot extends TimedRobot { Arm arm = new Arm(); Robot() { button.onTrue(arm.up()); } public void robotPeriodic() { ${periodic} } }` })
  assert.deepEqual(robot(''), ['no-scheduler'])
  assert.deepEqual(robot('CommandScheduler.getInstance().run();'), [])
  assert.deepEqual(robot('Scheduler.getDefault().run();'), [])
})
