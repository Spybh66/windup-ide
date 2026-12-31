// The Robot Map's reader: ports through constants and constructors, bindings, and the KitBot lessons' program.
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { parseJava } from '../src/robotmap/java.ts'
import { createSources } from '../src/robotmap/sources.ts'
import { freeId, readRobotMap, words } from '../src/robotmap/map.ts'
import { definitionsAt } from '../src/robotmap/definition.ts'
import { readProject } from '../src/robotmap/project.ts'

const map = (files) => readRobotMap(readProject(Object.entries(files)))
const ports = (files) => map(files).devices.map((d) => [d.name, d.type, d.number, d.bus, d.owner])

test('comments, text and generics do not confuse the reader', () => {
  const file = parseJava('A.java', `package a; /* class No {} */
    @Deprecated(since = "1") public class A<T extends B<T>> extends C<T> implements D, E<F, G> {
      private final Map<String, List<Integer>> m = new HashMap<String, List<Integer>>(), n = null; // }
      String s = "} class X {", t = """
        } class Y { """;
      enum Mode { ONE(1) { void x() {} }, TWO; int z; }
      record Port(int id, String bus) { Port { if (id < 0) throw new Error(); } }
      <Q> List<Q> go(final int a, Map<A, B> b, String... c) throws X { return null; }
      A() { this(1); }
      Factory<E, F, G> made = new Factory<E, F, G>().with(1);
      int[] last = {1, 2};
    }`)
  const cls = file.classes.find((c) => c.name === 'A')
  assert.deepEqual(file.classes.map((c) => c.name).sort(), ['A', 'Mode', 'Port'])
  assert.deepEqual(cls.supers, ['C', 'D', 'E'])
  assert.deepEqual(cls.fields.map((f) => f.name), ['m', 'n', 's', 't', 'made', 'last'])
  assert.deepEqual(cls.members.map((m) => [m.name, m.params.map((p) => p.name)]), [['go', ['a', 'b', 'c']], ['A', []]])
})

test('source that is being typed is read as far as it goes', () => {
  for (const text of ['class', 'class A {', 'class A { int x = ', 'class A { void f( { } }', '}}}}', 'class A { @', 'record R(', 'class A { int a = (1 + ; Foo f = new Foo(3', '"', 'class A { void f() { x.onTrue('])
    assert.doesNotThrow(() => map({ 'A.java': text, 'Robot.java': text }), text)
})

test('ports come from constants, arithmetic and static imports', () => {
  const files = {
    'Ports.java': 'package r; public final class Ports { static final int BASE = 0x10; public static final int LEFT_ID = BASE + 2 * 2; static class Arm { static final int kElbowMotorId = 7; } }',
    'Arm.java': 'package r; import static r.Ports.LEFT_ID; class Arm extends SubsystemBase { TalonFX a = new TalonFX(LEFT_ID, new CANBus("Upper")); SparkMax b = new SparkMax(Ports.Arm.kElbowMotorId, MotorType.kBrushless); SparkMax c = new SparkMax(1, 9, MotorType.kBrushless); }'
  }
  assert.deepEqual(ports(files), [
    ['Left', 'TalonFX', 20, 'Upper', 'Arm'],
    ['Elbow motor', 'SparkMax', 7, '', 'Arm'],
    ['C', 'SparkMax', 9, '1', 'Arm']
  ])
})

test('a port follows the constructors it is passed through', () => {
  const files = {
    'IO.java': 'package r; class IO { final TalonFX motor; IO(int id) { motor = new TalonFX(id); } IO(Device.CAN d, String n) { motor = new TalonFX(d.id(), new CANBus(d.bus())); } }',
    'Device.java': 'package r; interface Device { record CAN(int id, String bus) implements Device {} }',
    'Lift.java': 'package r; class Lift implements Mechanism { Lift(IO a, IO b) {} static Lift get() { return new Lift(new IO(3), new IO(new Device.CAN(4, "rio"), "x")); } }',
    'Unused.java': 'package r; class Unused { Unused(int id) { new CANcoder(id); } }'
  }
  assert.deepEqual(ports(files), [['Motor', 'TalonFX', 3, '', 'Lift'], ['Motor', 'TalonFX', 4, 'rio', 'Lift']])
})

test('a port follows overloaded constructors and is named after the constant that holds it', () => {
  const files = {
    'Ports.java': 'package r; class Ports { static final Can tower = new Can(20, "s0"); static final Can hood = new Can(19, "s0"); } record Can(int id, String bus) {}',
    'Motor.java': `package r; class Motor {
      Motor(String name, Config c, Can main, Follower... more) { this(name, Optional.empty(), c, main, more); }
      Motor(String name, Model m, Config c, Can main, Follower... more) { this(name, Optional.of(m), c, main, more); }
      private Motor(String name, Optional<Model> m, Config c, Can main, Follower... more) { motor = new TalonFX(main.id(), new CANBus(main.bus())); }
    }`,
    'Tower.java': 'package r; class Tower extends SubsystemBase { static final Can PORT = Ports.tower; Motor a = new Motor("a", MODEL, config(), PORT, FOLLOWERS); Motor b = new Motor("b", config(), Ports.hood); }'
  }
  assert.deepEqual(ports(files), [
    ['Hood', 'TalonFX', 19, 's0', 'Tower'],
    ['Tower', 'TalonFX', 20, 's0', 'Tower']
  ])
})

test('a private constructor is not the one another file calls', () => {
  const files = {
    'IO.java': 'package r; class IO { IO(String n, int id, int... more) { this(n, true, id, more); } private IO(String n, boolean on, int id, int... more) { new TalonFX(id); } }',
    'Lift.java': 'package r; class Lift implements Mechanism { IO io = new IO("a", 3, 4); }'
  }
  assert.deepEqual(ports(files), [['Io', 'TalonFX', 3, '', 'Lift']])
})

test('real and simulated hardware on the same port is one device', () => {
  const ways = [
    'return switch (MODE) { case REAL -> new TalonFX(5); case SIM -> new TalonFX(5); };',
    'if (real) { return new TalonFX(5); } else { return new TalonFX(5); }',
    'if (real) { return new TalonFX(5); } return new TalonFX(5);',
    'return real ? new TalonFX(5) : new TalonFX(5);'
  ]
  for (const way of ways) assert.equal(ports({ 'A.java': `class A { TalonFX get() { ${way} } }` }).length, 1, way)
  assert.equal(ports({ 'A.java': 'class A { TalonFX a = new TalonFX(5); TalonFX b = new TalonFX(5); }' }).length, 2)
})

test('a port that depends on running the program shows what was written', () => {
  const [device] = map({ 'A.java': 'class A { TalonFX m = new TalonFX(Files.read()); }' }).devices
  assert.equal(device.number, undefined)
  assert.equal(device.written, 'Files.read()')
})

test('bindings name the control, the event and the command', () => {
  const { bindings, controllers } = map({
    'RobotContainer.java': `class RobotContainer {
      private final CommandXboxController driver = new CommandXboxController(OI.PORT);
      Trigger ready = new Trigger(arm::ready);
      RobotContainer() {
        driver.rightBumper().and(driver.a()).onTrue(arm.up()).onFalse(new Lower(arm));
        ready.whileTrue(arm.hold());
      }
    }`,
    'OI.java': 'class OI { static final int PORT = 1; }'
  })
  assert.deepEqual(controllers.map((c) => [c.name, c.port]), [['driver', 1]])
  assert.deepEqual(bindings.map((b) => [b.controller, b.trigger, b.event, b.command]), [
    ['driver', 'Right bumper with a', 'when pressed', 'arm.up()'],
    ['driver', 'Right bumper with a', 'when released', 'Lower(arm)'],
    [undefined, 'ready', 'while true', 'arm.hold()']
  ])
})

test('names of constants read as words', () => {
  assert.deepEqual(['kFrontLeftDriveMotorId', 'SHOOTER_MOTOR_PORT', 'faceDown', 'ID'].map(words), ['Front left drive motor', 'Shooter motor', 'Face down', 'Id'])
})

test("the KitBot lessons' swerve drive", () => {
  const lessons = fileURLToPath(new URL('../../../lessons/kitbot-2026/', import.meta.url))
  const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : e.name.endsWith('.java') ? [join(dir, e.name)] : []))
  const { devices } = map(Object.fromEntries(walk(`${lessons}shared/src/main`).map((p) => [p, readFileSync(p, 'utf8')])))
  // CTRE's Tuner X writes these: eight motors and four encoders, and the gyro
  assert.deepEqual(devices.filter((d) => d.bus === 'Drivetrain').map((d) => d.number).sort((a, b) => a - b), [1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13, 14])
  assert.equal(freeId(devices, 'Drivetrain'), 7)
  assert.ok(devices.every((d) => d.owner === 'Drive'))
})

test('the files are read again only when they may have changed', async () => {
  const disk = new Map([['/p/src/main/java/A.java', 'class A {}'], ['/p/src/main/java/B.java', 'class B {}']])
  const uri = (path) => ({ path, toString: () => path })
  const open = []
  const on = {}
  let reads = 0
  const sources = createSources({
    RelativePattern: class {},
    workspace: {
      workspaceFolders: [{ uri: { path: '/p' } }],
      get textDocuments() {
        return open
      },
      onDidChangeTextDocument: (run) => (on.edit = run),
      createFileSystemWatcher: () => ({ onDidCreate: (run) => (on.create = run), onDidChange: (run) => (on.change = run), onDidDelete: (run) => (on.delete = run) }),
      findFiles: async () => [...disk.keys()].map(uri),
      fs: { readFile: async ({ path }) => (reads++, new TextEncoder().encode(disk.get(path))) }
    }
  })
  const texts = async (options) => (await sources.read(options)).map((f) => f.text)

  // Two readers of the same code share one read
  assert.deepEqual(await Promise.all([texts(), texts()]), [['class A {}', 'class B {}'], ['class A {}', 'class B {}']])
  assert.equal(reads, 2)

  let typed = 'class A { int a; }'
  const document = { uri: uri('/p/src/main/java/A.java'), getText: () => typed }
  open.push(document)
  on.edit({ document })
  assert.deepEqual(await texts(), [typed, 'class B {}'])
  assert.equal(reads, 2)

  // Closed without saving: what is on disk counts again
  open.pop()
  assert.deepEqual(await texts(), ['class A {}', 'class B {}'])
  assert.equal(reads, 3)

  disk.set('/p/src/main/java/B.java', 'class B { int b; }')
  on.change(uri('/p/src/main/java/B.java'))
  assert.deepEqual(await texts(), ['class A {}', 'class B { int b; }'])
  assert.equal(reads, 4)

  disk.delete('/p/src/main/java/B.java')
  on.delete(uri('/p/src/main/java/B.java'))
  assert.deepEqual(await texts(), ['class A {}'])

  // A change nobody reported is seen by a caller that asks for a fresh read
  disk.set('/p/src/main/java/A.java', 'class A { long a; }')
  assert.deepEqual(await texts({ fresh: true }), ['class A { long a; }'])
})

test('Go to Definition finds the project\'s own code', () => {
  const files = {
    'Arm.java': 'package r; class Arm extends Base { Motor motor = new Motor(1); Arm self() { return this; } void go(int a) {} void go(int a, int b) {} void run(int speed) { int twice = speed; go(twice, 1); motor.spin(); this.self().stop(); library.spin(); } }',
    'Base.java': 'package r; class Base { void stop() {} static Mode mode = Mode.FAST; enum Mode { SLOW, FAST } }',
    'Motor.java': 'package r; class Motor { Motor(int id) {} void spin() {} }',
    'Robot.java': 'package q; import r.Motor; class Robot { Runnable r = r.Arm::new; Arm arm; void f() { arm.motor.spin(); schedule(arm::self); } }'
  }
  const project = readProject(Object.entries(files))
  // The declaration that a name leads to, as its file and the text from there on
  const go = (path, around, name) => definitionsAt(project, path, files[path].indexOf(around) + around.indexOf(name)).map((at) => `${at.path} ${files[at.path].slice(at.start, at.start + 14)}`)
  assert.deepEqual(go('Arm.java', 'go(twice, 1)', 'go'), ['Arm.java go(int a, int '])
  assert.deepEqual(go('Arm.java', 'go(twice, 1)', 'twice'), ['Arm.java twice = speed;'])
  assert.deepEqual(go('Arm.java', '= speed', 'speed'), ['Arm.java speed) { int t'])
  assert.deepEqual(go('Arm.java', 'motor.spin()', 'spin'), ['Motor.java spin() {} }'])
  assert.deepEqual(go('Arm.java', 'motor.spin()', 'motor'), ['Arm.java motor = new Mo'])
  assert.deepEqual(go('Arm.java', 'new Motor(1)', 'Motor'), ['Motor.java Motor(int id) '])
  assert.deepEqual(go('Arm.java', 'self().stop()', 'stop'), ['Base.java stop() {} stat'])
  assert.deepEqual(go('Arm.java', 'library.spin()', 'spin'), [], 'a library is not guessed at')
  assert.deepEqual(go('Base.java', 'Mode.FAST', 'FAST'), ['Base.java FAST } }'])
  assert.deepEqual(go('Robot.java', 'arm.motor.spin()', 'spin'), ['Motor.java spin() {} }'])
  assert.deepEqual(go('Robot.java', 'arm::self', 'self'), ['Arm.java self() { retur'])
  assert.deepEqual(go('Robot.java', 'import r.Motor', 'Motor'), ['Motor.java Motor { Motor('])
})
