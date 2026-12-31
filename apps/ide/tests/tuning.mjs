// Which number in the source a tunable starts from, and how a new one is written there.
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { readProject } from '../src/robotmap/project.ts'
import { findOrigins, javaNumber, originOf, sliderRange } from '../src/tuning/find.ts'

/** The line a tunable's number is on with the number marked, or why there is none. */
function find(files, topic, started) {
  const found = originOf(findOrigins(readProject(Object.entries(files))), `/Tunables/${topic}`, started)
  if ('why' in found) return found.why
  const { path, start, end } = found.origin.literal
  const text = files[path]
  return `${text.slice(text.lastIndexOf('\n', start) + 1, start)}<${text.slice(start, end)}>${(text + '\n').slice(end).split('\n')[0]}`.trim()
}

const NUMBER = `class LoggedTunableNumber {
  LoggedTunableNumber(String k, double defaultValue) { this.key = "Tuning/" + k; init(defaultValue); }
  void init(double defaultValue) { number = Tunables.addDouble(key, defaultValue); }
}`

test('a number written in the call, in a constant and through a constructor', () => {
  const files = {
    'LoggedTunableNumber.java': NUMBER,
    'K.java': 'class K {\n  static final double SPEED = 4.5;\n  static final double BACK = -0.25;\n}',
    'Gains.java': 'class Gains {\n  Gains(String prefix, double kP) { p = new LoggedTunableNumber(prefix + "/kP", kP); }\n}',
    'Arm.java': `class Arm {
  final LoggedTunableNumber speed = new LoggedTunableNumber("Arm/Speed", K.SPEED);
  final TunableDouble back = Tunables.addDouble("Arm/Back", K.BACK);
  final TunableInt count = Tunables.addInt("Arm/Count", 3);
  final Gains up = new Gains("Arm/Up", 12);
  final Gains down = new Gains("Arm/Down", 12);
}`
  }
  assert.equal(find(files, 'Tuning/Arm/Speed', 4.5), 'static final double SPEED = <4.5>;')
  assert.equal(find(files, 'Arm/Back', -0.25), 'static final double BACK = <-0.25>;')
  assert.equal(find(files, 'Arm/Count', 3), 'final TunableInt count = Tunables.addInt("Arm/Count", <3>);')
  assert.equal(find(files, 'Tuning/Arm/Up/kP', 12), 'final Gains up = new Gains("Arm/Up", <12>);')
  assert.equal(find(files, 'Tuning/Arm/Down/kP', 12), 'final Gains down = new Gains("Arm/Down", <12>);')
})

test('nothing is saved where the number is not certain', () => {
  const files = {
    'LoggedTunableNumber.java': NUMBER,
    'Joint.java': `class Joint {
  Joint(String name, double kP) { this.name = name; p = new LoggedTunableNumber(this.name + "/kP", kP); }
}`,
    'Robot.java': `class Robot {
  Joint arm = new Joint("Arm", 5);
  Joint wrist = new Joint("Wrist", 5);
  Joint elbow = new Joint("Elbow", 8);
  LoggedTunableNumber half = new LoggedTunableNumber("Half", 10 / 2.0);
  LoggedTunableNumber read = new LoggedTunableNumber("Read", Files.read());
  LoggedTunableNumber now = new LoggedTunableNumber("Now", 2);
}`
  }
  assert.match(find(files, 'Tuning/Arm/kP', 5), /^More than one number/)
  assert.equal(find(files, 'Tuning/Elbow/kP', 8), 'Joint elbow = new Joint("Elbow", <8>);')
  assert.match(find(files, 'Tuning/Half', 5), /does not write this number out/)
  assert.match(find(files, 'Tuning/Read', 5), /does not write this number out/)
  assert.match(find(files, 'Tuning/Now', 1), /another number than the program started with/)
  assert.match(find(files, 'Tuning/Other', 1), /was not found/)
})

test("the KitBot lessons' gains go back into the file that CTRE's Tuner X writes", () => {
  const root = fileURLToPath(new URL('../../../lessons/kitbot-2026/shared/src/main', import.meta.url))
  const files = Object.fromEntries(readdirSync(root, { recursive: true }).filter((f) => f.endsWith('.java')).map((f) => [f, readFileSync(join(root, f), 'utf8')]))
  const gain = (name) => Number(new RegExp(`${name}\\(([\\d.]+)\\)`).exec(files[Object.keys(files).find((f) => f.endsWith('TunerConstants.java'))].split('driveGains =')[1])[1])
  assert.match(find(files, 'Tuning/Drive/PID/Drive/kP', gain('withKP')), /\.withKP\(<[\d.]+>\)/)
  assert.match(find(files, 'Tuning/Drive/PID/Drive/kS', gain('withKS')), /\.withKS\(<[\d.]+>\)/)
  assert.match(find(files, 'Tuning/Drive/PID/Drive/kG', 0), /does not write this number out/)
})

test('a number in a place for whole numbers is known as one', () => {
  const whole = (code, name, started) => {
    const files = { 'Count.java': 'class TunableCount { TunableCount(String k, int start) { Tunables.addDouble(k, start); } }', 'LoggedTunableNumber.java': NUMBER, 'Arm.java': `class Arm { ${code} }` }
    return originOf(findOrigins(readProject(Object.entries(files))), `/Tunables/${name}`, started).origin.whole
  }
  assert.equal(whole('TunableInt a = Tunables.addInt("Arm/A", 3);', 'Arm/A', 3), true)
  assert.equal(whole('TunableCount a = new TunableCount("Arm/A", 3);', 'Arm/A', 3), true)
  assert.equal(whole('Arm() { int start = 3; Tunables.addDouble("Arm/A", start); }', 'Arm/A', 3), true)
  assert.equal(whole('void add(String k, int start) { Tunables.addDouble(k, start); } Arm() { add("Arm/A", 3); }', 'Arm/A', 3), true)
  assert.equal(whole('void add(String k, double start) { Tunables.addDouble(k, start); } Arm() { add("Arm/A", 3); }', 'Arm/A', 3), false)
  assert.equal(whole('TunableDouble a = Tunables.addDouble("Arm/A", 3);', 'Arm/A', 3), false)
  assert.equal(whole('LoggedTunableNumber a = new LoggedTunableNumber("Arm/A", 3);', 'Tuning/Arm/A', 3), false)
})

test('a number keeps the style of the one it replaces', () => {
  assert.equal(javaNumber(5, '4.5', false), '5.0')
  assert.equal(javaNumber(5, '4', false), '5')
  assert.equal(javaNumber(5.25, '4', false), '5.25')
  assert.equal(javaNumber(0.5, '1.0f', false), '0.5f')
  assert.equal(javaNumber(-2, '-1.5', false), '-2.0')
  assert.equal(javaNumber(12, '0x0F', false), '12')
  assert.equal(javaNumber(5.25, '4', true), undefined)
  assert.equal(javaNumber(5.25, '4L', false), undefined)
  assert.equal(javaNumber(NaN, '4', false), undefined)
})

test('a slider reaches past the starting value and any value set since', () => {
  assert.deepEqual(sliderRange(60, 60, false), { min: 0, max: 200, step: 1 })
  assert.deepEqual(sliderRange(0, 0, false), { min: 0, max: 1, step: 0.005 })
  assert.deepEqual(sliderRange(-3, -3, false), { min: -10, max: 0, step: 0.05 })
  assert.deepEqual(sliderRange(-3, 40, true), { min: -50, max: 50, step: 1 })
  assert.equal(sliderRange(0.1, 0.1, false).max, 0.2)
})
