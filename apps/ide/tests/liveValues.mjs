// Which topics a line of robot code logs, and the text shown for their values.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { describe, formatValue } from '../src/livevalues/format.ts'
import { findSites } from '../src/livevalues/sites.ts'
import { readProject } from '../src/robotmap/project.ts'

const TOPICS = [
  '/AdvantageKit/RealOutputs/Drive/Speed',
  '/AdvantageKit/RealOutputs/Drive/SpeedError',
  '/AdvantageKit/RealOutputs/Arm/Position',
  '/AdvantageKit/RealOutputs/Wrist/Position',
  '/AdvantageKit/RealOutputs/Arm/Sim/AppliedVolts',
  '/AdvantageKit/RealOutputs/Arm/Sim/Volts',
  '/AdvantageKit/RealOutputs/Module2/State',
  '/AdvantageKit/Fuel/Launcher/Volts',
  '/AdvantageKit/Fuel/Feeder/Volts',
  '/AdvantageKit/Fuel/Feeder/CurrentAmps',
  '/Telemetry/Drive/Speed'
]

/** The topics of each line that logs something, by the line's text. */
function topicsByLine(files) {
  const project = readProject(Object.entries(files))
  const found = {}
  for (const { path, end, topics } of findSites(project)) {
    const text = files[path]
    const line = text.slice(text.lastIndexOf('\n', end) + 1, (text + '\n').indexOf('\n', end)).trim()
    found[line] = [...(found[line] ?? []), ...TOPICS.filter((t) => topics.test(t))]
  }
  return found
}

test('logging calls find their own topic', () => {
  const found = topicsByLine({
    'Names.java': 'class Names { static final String DRIVE = "Drive"; }',
    'Drive.java': `class Drive {
  void periodic() {
    Logger.recordOutput("Drive/Speed", speed);
    Logger.recordOutput(Names.DRIVE + "/SpeedError", 1.0);
    Telemetry.log("Drive/Speed", speed);
    Logger.recordOutput(
        "Drive/Speed",
        max(speed, 1));
    other.recordOutput("Drive/Speed", speed);
    Logger.recordOutput(key, speed);
  }
}`
  })
  assert.deepEqual(found, {
    'Logger.recordOutput("Drive/Speed", speed);': ['/AdvantageKit/RealOutputs/Drive/Speed'],
    'Logger.recordOutput(Names.DRIVE + "/SpeedError", 1.0);': ['/AdvantageKit/RealOutputs/Drive/SpeedError'],
    'Telemetry.log("Drive/Speed", speed);': ['/Telemetry/Drive/Speed'],
    'max(speed, 1));': ['/AdvantageKit/RealOutputs/Drive/Speed']
  })
})

test('a name made while the program runs finds every topic it can be, and no other', () => {
  const found = topicsByLine({
    'Joint.java': `class Joint {
  Joint(String name) { this.name = name; }
  void periodic() {
    Logger.recordOutput(name + "/Position", 1.0);
    Logger.recordOutput(key + "Volts", 1.0);
    Logger.recordOutput("Module" + index + "/State", 1.0);
  }
}`
  })
  assert.deepEqual(found['Logger.recordOutput(name + "/Position", 1.0);'], ['/AdvantageKit/RealOutputs/Arm/Position', '/AdvantageKit/RealOutputs/Wrist/Position'])
  // Not AppliedVolts, which another line logs
  assert.deepEqual(found['Logger.recordOutput(key + "Volts", 1.0);'], ['/AdvantageKit/RealOutputs/Arm/Sim/Volts'])
  assert.deepEqual(found['Logger.recordOutput("Module" + index + "/State", 1.0);'], ['/AdvantageKit/RealOutputs/Module2/State'])
})

test('annotated outputs and the fields of logged inputs', () => {
  const found = topicsByLine({
    'RollerIO.java': `interface RollerIO {
  @AutoLog
  class RollerInputs {
    public double volts = 0.0;
    public double currentAmps;
  }
}`,
    'Fuel.java': `class Fuel {
  private final RollerInputsAutoLogged launcherInputs = new RollerInputsAutoLogged();
  private final RollerInputsAutoLogged feederInputs = new RollerInputsAutoLogged();
  void periodic() {
    Logger.processInputs("Fuel/Launcher", launcherInputs);
    Logger.processInputs("Fuel/Feeder", feederInputs);
  }
  @AutoLogOutput(key = "Drive/Speed")
  double speed() { return 1; }
  @AutoLogOutput(key = "Module{index}/State")
  double state() { return 1; }
}`
  })
  assert.deepEqual(found, {
    'public double volts = 0.0;': ['/AdvantageKit/Fuel/Launcher/Volts', '/AdvantageKit/Fuel/Feeder/Volts'],
    'public double currentAmps;': ['/AdvantageKit/Fuel/Feeder/CurrentAmps'],
    '@AutoLogOutput(key = "Drive/Speed")': ['/AdvantageKit/RealOutputs/Drive/Speed'],
    '@AutoLogOutput(key = "Module{index}/State")': ['/AdvantageKit/RealOutputs/Module2/State']
  })
})

test('values are short', () => {
  assert.equal(formatValue('double', 1.23456), '1.235')
  assert.equal(formatValue('double', 0.00001234), '1.2e-5')
  assert.equal(formatValue('double', 12), '12')
  assert.equal(formatValue('boolean', false), 'false')
  assert.equal(formatValue('string', 'a\nb'.padEnd(80, 'x')).length, 45)
  assert.equal(formatValue('double[]', [1, 2, 3, 4]), '[1, 2, 3, ... 4 in all]')
  const pose = new Uint8Array(new Float64Array([1, 2.5, Math.PI / 2]).buffer)
  assert.match(formatValue('struct:Pose2d', pose), /^x 1, y 2\.500, degrees 90/)
  assert.equal(formatValue('struct:Unknown', pose), undefined)
})

test('more than one topic on a line is told apart by what differs', () => {
  const topic = (name, value) => ({ name, type: 'double', value })
  assert.deepEqual(describe([topic('/A/Fuel/Launcher/Volts', 1), topic('/A/Fuel/Feeder/Volts', 2)])?.text, 'Launcher 1  |  Feeder 2')
  assert.equal(describe([topic('/A/Speed', 3)])?.text, '3')
  assert.match(describe(Array.from({ length: 6 }, (_, i) => topic(`/A/M${i}/V`, i)))?.text ?? '', /^M0 0  \|  .*2 more$/)
  assert.equal(describe([topic('/A/None', undefined)]), undefined)
})
