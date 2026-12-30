import assert from 'node:assert/strict'
import test, { after } from 'node:test'
import { createServer } from 'vite'

// The catalog is built by Vite from the files under /lessons, so it is loaded through Vite here
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' })
after(() => vite.close())

test('the catalog holds the lessons of the repository with their step text', async () => {
  const { catalog, findLesson } = await vite.ssrLoadModule('/src/learn/catalog.ts')
  const all = catalog()
  assert.ok(all.length >= 1)
  const hello = findLesson('hello-robot')
  assert.equal(hello.lesson.title, 'Hello, robot')
  assert.equal(hello.track, 'Java from zero, on a robot')
  for (const entry of all) {
    for (const step of entry.lesson.steps) assert.match(entry.text(step.id), /^# /, `${entry.lesson.id} ${step.id}`)
  }
  assert.equal(findLesson('no-such-lesson'), undefined)
})

test('the KitBot track follows the Java track, with its starter and checkpoint files', async () => {
  const { catalog, findLesson } = await vite.ssrLoadModule('/src/learn/catalog.ts')
  const tracks = [...new Set(catalog().map((entry) => entry.track))]
  assert.deepEqual(tracks, ['Java from zero, on a robot', 'Program the 2026 KitBot'])
  assert.deepEqual(catalog().filter((entry) => entry.track === tracks[0]).map((entry) => entry.lesson.id), [
    'hello-robot',
    'count-the-loops',
    'make-a-decision',
    'write-a-method',
    'get-an-answer-back',
    'do-it-again',
    'build-a-class',
    'make-an-object',
    'name-your-numbers',
    'sort-into-packages',
    'one-promise-two-classes',
    'pick-with-a-switch',
    'hand-over-code'
  ])
  const kitbot = catalog().filter((entry) => entry.track === tracks[1])
  assert.deepEqual(kitbot.map((entry) => entry.lesson.id), [
    'meet-the-kitbot',
    'constants-and-ports',
    'the-hardware-layer',
    'a-mechanism-and-its-first-command',
    'bind-a-button',
    'drive-with-sticks',
    'see-it-on-the-field',
    'field-relative-driving',
    'a-command-with-steps',
    'an-autonomous-routine',
    'drive-to-a-place',
    'slow-down-to-stop',
    'hold-your-ground',
    'two-jobs-at-once',
    'hold-a-speed',
    'tune-while-it-runs',
    'read-a-graph',
    'a-sensor',
    'states',
    'aim-while-driving',
    'launch-twice',
    'choose-a-routine',
    'save-a-log',
    'real-motors'
  ])
  for (const entry of kitbot) {
    assert.equal(entry.lesson.template, 'Command v3 Robot')
    // A checkpoint is the whole project, so a learner can start at any lesson
    for (const file of entry.lesson.checkpoint) assert.equal(typeof entry.checkpoint(file), 'string', `${entry.lesson.id} ${file}`)
    for (const step of entry.lesson.steps) {
      for (const action of step.actions ?? []) if (action.type === 'add') assert.equal(typeof entry.starter(action.from), 'string', `${entry.lesson.id} ${action.from}`)
    }
  }
  const first = findLesson('meet-the-kitbot')
  assert.match(first.checkpoint('src/main/java/first/robot/Robot.java'), /class Robot extends LoggedRobot/)
  assert.match(first.checkpoint('build.gradle'), /akit-processor/)
  assert.match(findLesson('drive-with-sticks').starter('starter/DriveCommands.java'), /public final class DriveCommands/)
  // The handed-out files are stored once for the track, and every lesson's checkpoint serves them
  const teamDrive = 'src/main/java/frc/robot/subsystems/drive/Drive.java'
  for (const entry of [first, kitbot.at(-1)]) {
    assert.ok(entry.lesson.checkpoint.includes(teamDrive))
    assert.match(entry.checkpoint(teamDrive), /class Drive/)
    assert.equal(entry.shared(teamDrive), true)
    assert.equal(entry.shared('src/main/java/first/robot/Robot.java'), false)
  }
  assert.match(kitbot.at(-1).checkpoint('src/main/java/first/robot/commands/DriveCommands.java'), /aimAtGoal/)
})
