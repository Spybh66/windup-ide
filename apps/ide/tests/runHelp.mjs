// What the IDE says about a crash and a slow loop, from the text a robot program prints.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { explainException } from '../src/runhelp/explain.ts'
import { RunWatch, parseFrame, sourceLinks } from '../src/runhelp/watch.ts'

const ROBOT = `package first.robot;

public class Robot extends TimedRobot {
  @Override
  public void robotPeriodic() {
  }
}
`
const ARM = `package first.robot.arm;
public class Arm extends SubsystemBase {
  @Override public void periodic() {}
}
`
const SOURCES = { 'first/robot/Robot.java': ROBOT, 'first/robot/arm/Arm.java': ARM }
const OWN = '\tat first.robot.Robot.crash(Robot.java:48)\n\tat first.robot.Robot.robotPeriodic(Robot.java:36)\n'
const WPILIB = '\tat org.wpilib.framework.IterativeRobotBase.loopFunc(IterativeRobotBase.java:382)\n\tat org.wpilib.framework.RobotBase.runRobot(RobotBase.java:535)\n'

// As WPILib 2027 prints it: the error, the crash report, and what it says on the way out
const crash = (exception, trace, lead = 'Unhandled exception:') =>
  `Error at first.robot.Robot.crash(Robot.java:48): ${lead} ${exception}\n${trace}\nProgram Crash: ${lead} ${exception}\nLocation: first.robot.Robot.crash(Robot.java:48)\nCall Stack:\n${trace}\n` +
  'Warning at org.wpilib.framework.RobotBase.runRobot(RobotBase.java:552): The robot program quit unexpectedly. This is usually due to a code error.\n'

const run = (text, sources = SOURCES) => {
  const watch = new RunWatch(sources)
  const during = watch.add(text)
  return { during, after: watch.end() }
}

test('a crash is told once, at the end, at the first line of the project', () => {
  const text = crash('java.lang.NullPointerException: Cannot invoke "String.length()" because "this.label" is null', '\tat java.base/java.util.Objects.requireNonNull(Objects.java:220)\n' + OWN + WPILIB)
  const { during, after } = run(text)
  assert.deepEqual(during, [])
  assert.equal(after.length, 1)
  assert.deepEqual([after[0].kind, after[0].path, after[0].line], ['crash', 'first/robot/Robot.java', 48])
  assert.match(after[0].message, /^NullPointerException in crash\(\)\. label is null/)

  // The output arrives in pieces that end anywhere
  const watch = new RunWatch(SOURCES)
  for (const char of text) assert.deepEqual(watch.add(char), [])
  assert.deepEqual(watch.end(), after)
})

test('a crash in the constructor, in a lambda and outside the project', () => {
  const made = run(crash('java.lang.ArithmeticException: / by zero', '\tat first.robot.arm.Arm.<init>(Arm.java:2)\n' + WPILIB, 'Unhandled exception instantiating robot Robot')).after
  assert.deepEqual([made[0].path, made[0].line], ['first/robot/arm/Arm.java', 2])
  assert.match(made[0].message, /in the constructor\. A whole number/)

  const lambda = run(crash('java.lang.IllegalStateException: Not ready', '\tat first.robot.Robot.lambda$bindings$2(Robot.java:9)\n' + WPILIB)).after
  assert.match(lambda[0].message, /a lambda in bindings\(\)\. Not ready$/)

  const outside = run(crash('java.lang.StackOverflowError', WPILIB)).after
  assert.equal(outside[0].path, undefined)
  assert.match(outside[0].message, /calling itself/)
})

test('a port made twice names both places', () => {
  const [found] = run(
    crash(
      'org.wpilib.hardware.hal.util.AllocationException: Code: -1029\nDigital IO 3 previously allocated.\nLocation of the previous allocation:\n\tat first.robot.arm.Arm.<init>(Arm.java:2)\n' + WPILIB + '\nLocation of the current allocation:',
      OWN + WPILIB
    )
  ).after
  assert.equal(found.line, 48)
  assert.match(found.message, /use Digital IO port 3\..*made first at src\/main\/java\/first\/robot\/arm\/Arm\.java:2/)
})

test('an exception that does not stop the program is told at once, at its cause, and once', () => {
  const text = `java.lang.RuntimeException: failed\n${OWN}\t... 3 more\nCaused by: java.lang.ArrayIndexOutOfBoundsException: Index 3 out of bounds for length 3\n\tat first.robot.arm.Arm.periodic(Arm.java:3)\n\t... 5 more\nnext\n`
  const { during, after } = run(text + text)
  assert.deepEqual(after, [])
  assert.equal(during.length, 1)
  assert.deepEqual([during[0].kind, during[0].path], ['exception', 'first/robot/arm/Arm.java'])
  assert.match(during[0].message, /3 items, numbered from 0 to 2/)
})

test('ordinary output, warnings and errors without the project in them say nothing', () => {
  for (const text of [
    'Loading java.lang.Example: done\nhello\n',
    'java.io.IOException: retrying\nok\n',
    'Warning at org.wpilib.system.Watchdog.schedulerFunc(Watchdog.java:268): Watchdog not fed within 0.020000s\n\n',
    `Warning at org.wpilib.x.Y.z(Y.java:1): Joystick unplugged\n${WPILIB}\n`,
    '\tspeed: 0.5s\n\tspeed: 0.5s\n\tspeed: 0.5s\n\n'
  ])
    assert.deepEqual(run(text), { during: [], after: [] }, text)
})

const epochs = (...list) => `Warning at org.wpilib.system.Tracer.lambda$printEpochs$0(Tracer.java:63): ${list.map(([name, s]) => `\t${name}: ${s.toFixed(6)}s\n`).join('')}\n`

test('a slow loop is told once it keeps happening, with the slowest part', () => {
  const report = epochs(['Arm.periodic()', 0.0655], ['buttons.run()', 0.0001]) + epochs(['robotPeriodic()', 0.0665], ['disabledPeriodic()', 0.0001])
  const watch = new RunWatch(SOURCES)
  assert.deepEqual(watch.add(report + report), [])
  const found = watch.add(report + report + report)
  assert.equal(found.length, 1)
  assert.deepEqual([found[0].kind, found[0].path, found[0].line], ['slow', 'first/robot/arm/Arm.java', 3])
  assert.match(found[0].message, /Arm\.periodic\(\) is the slowest part: 66 ms/)

  // Without a command scheduler's report, the robot class is all there is
  const plain = run(epochs(['robotPeriodic()', 0.04]).repeat(3)).during
  assert.deepEqual([plain[0].path, plain[0].line], ['first/robot/Robot.java', 5])
  // A hiccup now and then is not a slow program
  let now = 0
  const calm = new RunWatch(SOURCES, () => (now += 6000))
  for (let i = 0; i < 9; i++) assert.deepEqual(calm.add(epochs(['robotPeriodic()', 0.04])), [])
  // A part of WPILib itself has no line
  assert.equal(run(epochs(['TunableRegistry.update()', 0.04]).repeat(3)).during[0].path, undefined)
})

test('a line of a stack trace has a place', () => {
  assert.deepEqual(parseFrame('\tat first.robot.Robot$Mode.lambda$next$0(Robot.java:31)'), { path: 'first/robot/Robot.java', method: 'lambda$next$0', line: 31 })
  assert.deepEqual(parseFrame('\tat app//first.Main.main(Main.java:5)')?.path, 'first/Main.java')
  assert.equal(parseFrame('\tat java.base/jdk.internal.Foo.bar(Native Method)'), undefined)
  assert.equal(parseFrame('look at first.robot.Robot'), undefined)
})

test('terminal lines that name a project file can be clicked', () => {
  const part = (text) => sourceLinks(text).map(({ path, line, start, length }) => [path, line, text.slice(start, start + length)])
  const note = 'It was made first at src/main/java/first/robot/Robot.java:108.'
  assert.deepEqual(part(note), [['src/main/java/first/robot/Robot.java', 108, 'src/main/java/first/robot/Robot.java:108']])
  assert.deepEqual(part('src/main/java/first/Main.java:5: error: x').length, 1)
  assert.deepEqual(part('\tat first.robot.Robot.crash(Robot.java:48)')[0], ['src/main/java/first/robot/Robot.java', 48, 'Robot.java:48'])
  assert.deepEqual(part('https://example.com/src/main/java/A.java:3'), [])
})

test('common exceptions are explained', () => {
  const cases = [
    ['java.lang.NullPointerException', 'Cannot invoke "org.wpilib.Spark.set(double)" because the return value of "first.robot.Arm.motor()" is null', /^What motor\(\) gave back is null/],
    ['java.lang.NullPointerException', 'Cannot read field "x" because "<local4>" is null', /^A local variable here is null/],
    ['java.lang.NullPointerException', '', /Something on this line is null/],
    ['java.lang.ArrayIndexOutOfBoundsException', 'Index 0 out of bounds for length 0', /empty/],
    ['java.lang.ClassCastException', 'class first.robot.ArmIOSim cannot be cast to class first.robot.ArmIOReal (first.robot.ArmIOSim and ...)', /is a ArmIOSim, .* a ArmIOReal/],
    ['java.lang.NumberFormatException', 'For input string: "1,5"', /"1,5" is not a number/],
    ['java.util.NoSuchElementException', 'No value present', /Optional is empty/]
  ]
  for (const [type, message, expected] of cases) assert.match(explainException(type, message) ?? 'no help', expected, message)
  assert.equal(explainException('java.lang.IllegalArgumentException', 'speed'), undefined)
})
