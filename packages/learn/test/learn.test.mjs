import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { ALL_TESTS, addSample, back, check, compare, currentStep, decodeStruct, evaluate, exportProgress, hint, importProgress, isComplete, isStepDone, lessonProblems, lessonState, next, parseTestResults, renderInline, renderMarkdown, resetStep, restore, start } from '../src/index.ts'

const lesson = () => ({
  id: 'hello-robot',
  title: 'Hello robot',
  version: 1,
  steps: [
    { id: 'read', title: 'Meet the robot', text: 'steps/read.md' },
    {
      id: 'print',
      title: 'Print a line',
      text: 'steps/print.md',
      hints: ['Look at robotInit.', 'Use System.out.println.'],
      actions: [{ type: 'open', file: 'src/main/java/frc/robot/Robot.java', line: 12 }, { type: 'simulate' }],
      checks: [
        { type: 'compiles' },
        { type: 'source', file: 'src/main/java/frc/robot/Robot.java', contains: 'System.out.println' },
        { type: 'console', contains: 'Hello robot' }
      ]
    },
    {
      id: 'drive',
      title: 'Drive forward',
      text: 'steps/drive.md',
      checks: [
        { type: 'nt', topic: '/Robot/Pose', index: 0, op: '>', value: 2, withinSeconds: 5 },
        { type: 'hal', device: 'PWM', id: '0', key: '<speed', op: '>', value: 0 }
      ]
    }
  ]
})

test('a well formed lesson has no problems', () => {
  assert.deepEqual(lessonProblems(lesson()), [])
})

test('problems name the place and the rule', () => {
  const bad = lesson()
  bad.id = 'Hello Robot'
  bad.version = 0
  bad.steps[1].id = 'read'
  bad.steps[1].checks.push({ type: 'source', file: '../secrets.txt', contains: 'x' }, { type: 'nt', topic: 'Pose', op: '~', value: 1 }, { type: 'telepathy' })
  bad.steps[2].text = '/etc/passwd'
  bad.steps[2].actions = [{ type: 'open', file: '/abs' }, { type: 'dance' }, { type: 'enable', mode: 'test' }, { type: 'enable', mode: 'teleop' }, { type: 'fuel' }]
  const problems = lessonProblems(bad)
  for (const expected of [
    'id: must be lower case words joined by hyphens',
    'version: must be a whole number from 1',
    'steps[1].id: read is used twice',
    'steps[1].checks[3]: file must be a path inside the project',
    'steps[1].checks[4]: topic must start with /',
    'steps[1].checks[4]: op must be one of == != > >= < <=',
    'steps[1].checks[5]: unknown check type telepathy',
    'steps[2].text: must name a Markdown file in the lesson folder',
    'steps[2].actions[0]: file must be a path inside the project',
    'steps[2].actions[1]: unknown action type dance',
    'steps[2].actions[2]: mode must be teleop or autonomous'
  ]) {
    assert.ok(problems.includes(expected), `missing: ${expected}\n${problems.join('\n')}`)
  }
  assert.deepEqual(lessonProblems(null), ['lesson: must be an object'])
  assert.ok(lessonProblems({ ...lesson(), steps: [] }).includes('steps: needs at least one step'))
  assert.ok(lessonProblems({ ...lesson(), steps: [{ id: 'a', title: 'A', text: 'a.md', checks: [{ type: 'source', file: 'A.java', contains: 'x', matches: 'y' }] }] })[0].includes('exactly one of contains and matches'))
  assert.ok(lessonProblems({ ...lesson(), steps: [{ id: 'a', title: 'A', text: 'a.md', checks: [{ type: 'source', file: 'A.java', matches: '(' }] }] })[0].includes('not a valid pattern'))
})

test('comparisons', () => {
  assert.equal(compare(3, '>', 2), true)
  assert.equal(compare(2, '>=', 2), true)
  assert.equal(compare(1, '<', 2), true)
  assert.equal(compare(true, '==', true), true)
  assert.equal(compare('a', '!=', 'b'), true)
  // Ordering needs numbers on both sides
  assert.equal(compare('3', '>', 2), false)
  assert.equal(compare(undefined, '<', 2), false)
})

test('checks without evidence fail with what to do', () => {
  assert.match(evaluate({ type: 'compiles' }, {}).message, /Build the project/)
  assert.match(evaluate({ type: 'junit' }, {}).message, /Run the tests/)
  assert.match(evaluate({ type: 'console', contains: 'x' }, {}).message, /Run the simulation/)
  assert.match(evaluate({ type: 'nt', topic: '/a', op: '==', value: 1 }, {}).message, /has not published \/a/)
  assert.match(evaluate({ type: 'hal', device: 'PWM', id: '0', key: '<speed', op: '>', value: 0 }, { hal: [{ type: 'DIO', device: '1', data: {} }] }).message, /PWM 0 is not in use/)
  assert.match(evaluate({ type: 'source', file: 'A.java', contains: 'x' }, { files: {} }).message, /A.java does not exist/)
})

test('each check type passes on matching evidence', () => {
  assert.equal(evaluate({ type: 'compiles' }, { build: { ok: true } }).passed, true)
  assert.equal(evaluate({ type: 'compiles' }, { build: { ok: false } }).passed, false)
  assert.match(evaluate({ type: 'compiles' }, { build: { ok: false, error: { file: 'A.java', line: 3, message: "';' expected" } } }).message, /A.java, line 3: ';' expected/)
  assert.equal(evaluate({ type: 'junit' }, { junit: { passed: ['a'], failed: [] } }).passed, true)
  assert.equal(evaluate({ type: 'junit' }, { junit: { passed: ['a'], failed: ['b'] } }).passed, false)
  assert.equal(evaluate({ type: 'junit' }, { junit: { passed: [], failed: [] } }).passed, false)
  assert.equal(evaluate({ type: 'junit', test: 'b' }, { junit: { passed: ['a'], failed: ['b'] } }).passed, false)
  assert.equal(evaluate({ type: 'junit', test: 'a' }, { junit: { passed: ['a'], failed: ['b'] } }).passed, true)
  const files = { 'A.java': 'void drive(double speed) { motor.set(speed); }' }
  assert.equal(evaluate({ type: 'source', file: 'A.java', contains: 'motor.set' }, { files }).passed, true)
  assert.equal(evaluate({ type: 'source', file: 'A.java', matches: 'void\\s+drive\\(' }, { files }).passed, true)
  assert.equal(evaluate({ type: 'source', file: 'A.java', contains: 'Thread.sleep', absent: true }, { files }).passed, true)
  assert.equal(evaluate({ type: 'source', file: 'A.java', contains: 'motor.set', absent: true }, { files }).passed, false)
  assert.equal(evaluate({ type: 'console', contains: 'Hello' }, { console: 'Hello robot\n' }).passed, true)
  const commit = { type: 'git', args: ['log', '--oneline'], matches: '^\\w+ Add a checklist$', label: 'the checklist is in a commit' }
  const log = { git: { 'log --oneline': 'b2 Raise the voltage\na1 Add a checklist\n' } }
  assert.equal(evaluate(commit, log).passed, true)
  assert.equal(evaluate({ ...commit, absent: true }, log).message, 'Not yet: the checklist is in a commit.')
  assert.match(evaluate(commit, {}).message, /no commit yet/)
  assert.match(evaluate({ ...commit, args: ['status'] }, {}).message, /git init/)
  assert.equal(evaluate({ type: 'hal', device: 'PWM', id: '0', key: '<speed', op: '>', value: 0 }, { hal: [{ type: 'PWM', device: '0', data: { '<speed': 0.5 } }] }).passed, true)
})

test('a NetworkTables check looks at samples over time', () => {
  const nt = { '/Robot/Pose': [{ t: 1, value: [0.5, 0, 0] }, { t: 4, value: [2.5, 0, 0] }, { t: 9, value: [6, 0, 0] }], '/Speed': [{ t: 0.1, value: 1.5 }] }
  const reach = (value, withinSeconds) => evaluate({ type: 'nt', topic: '/Robot/Pose', index: 0, op: '>', value, withinSeconds }, { nt })
  assert.equal(reach(2, 5).passed, true)
  assert.equal(reach(5, 5).passed, false)
  assert.match(reach(5, 5).message, /within 5 s of enabling/)
  assert.equal(reach(5).passed, true)
  assert.equal(evaluate({ type: 'nt', topic: '/Speed', op: '==', value: 1.5 }, { nt }).passed, true)
  // An index on a value that is not a list never matches
  assert.equal(evaluate({ type: 'nt', topic: '/Speed', index: 0, op: '==', value: 1.5 }, { nt }).passed, false)
})

test('a learner walks through a lesson', () => {
  const l = lesson()
  let p = start(l)
  assert.equal(currentStep(l, p).id, 'read')
  // A reading step is done as shown
  assert.equal(isStepDone(l, p), true)
  p = next(l, p)
  assert.equal(currentStep(l, p).id, 'print')
  // A step with checks holds the learner until they pass
  assert.equal(next(l, p), p)

  let shown = hint(l, p)
  assert.deepEqual(shown.hints, ['Look at robotInit.'])
  shown = hint(l, shown.progress)
  shown = hint(l, shown.progress)
  assert.deepEqual(shown.hints, ['Look at robotInit.', 'Use System.out.println.'])
  p = shown.progress

  const partial = check(l, p, { build: { ok: true }, files: { 'src/main/java/frc/robot/Robot.java': 'System.out.println("Hello robot");' } })
  assert.equal(partial.passed, false)
  assert.deepEqual(partial.results.map((r) => r.passed), [true, true, false])
  assert.equal(next(l, partial.progress).step, 1)

  const full = check(l, p, { build: { ok: true }, files: { 'src/main/java/frc/robot/Robot.java': 'System.out.println("Hello robot");' }, console: 'Hello robot' })
  assert.equal(full.passed, true)
  p = next(l, full.progress)
  assert.equal(currentStep(l, p).id, 'drive')
  assert.equal(isComplete(l, p), false)
  p = check(l, p, { nt: { '/Robot/Pose': [{ t: 3, value: [2.4, 0, 0] }] }, hal: [{ type: 'PWM', device: '0', data: { '<speed': 1 } }] }).progress
  assert.equal(isComplete(l, p), true)
  // The last step has nowhere to go
  assert.equal(next(l, p), p)
  assert.equal(back(p).step, 1)
  assert.equal(back(start(l)).step, 0)

  const reset = resetStep(l, back(p))
  assert.deepEqual(reset.done, ['drive'])
  assert.deepEqual(reset.hints, {})
})

test('stored progress survives a reload and a changed lesson', () => {
  const l = lesson()
  const saved = JSON.parse(JSON.stringify({ lesson: 'hello-robot', version: 1, step: 2, done: ['print'], hints: { print: 2 } }))
  assert.deepEqual(restore(l, saved), saved)
  // A new version drops steps that are gone and lands on the first open step
  const changed = { ...l, version: 2, steps: [l.steps[0], l.steps[2]] }
  assert.deepEqual(restore(changed, saved), { lesson: 'hello-robot', version: 2, step: 1, done: [], hints: {} })
  const moved = { ...l, version: 2 }
  assert.deepEqual(restore(moved, { ...saved, done: ['print', 'drive', 'gone', 7] }), { lesson: 'hello-robot', version: 2, step: 2, done: ['print', 'drive'], hints: { print: 2 } })
  for (const junk of [null, 'x', {}, { lesson: 'other', done: [] }, { lesson: 'hello-robot' }]) assert.deepEqual(restore(l, junk), start(l))
  assert.equal(restore(l, { ...saved, step: 99 }).step, 2)
})

test('a label replaces the wording of a check, but not an instruction', () => {
  const check = { type: 'hal', device: 'PWM', id: '0', key: '<raw', op: '>', value: 1600, label: 'the motor is turning forward' }
  const hal = (raw) => [{ type: 'PWM', device: '0', data: { '<raw': raw } }]
  assert.deepEqual(evaluate(check, { hal: hal(1752) }), { passed: true, message: 'The motor is turning forward.' })
  assert.deepEqual(evaluate(check, { hal: hal(1500) }), { passed: false, message: 'Not yet: the motor is turning forward.' })
  assert.match(evaluate(check, { hal: [] }).message, /simulation is not running/)
  assert.match(evaluate(check, { hal: [{ type: 'DIO', device: '1', data: {} }] }).message, /^PWM 0 is not in use/)
  assert.equal(evaluate({ type: 'source', file: 'A.java', contains: 'x', label: 'the code uses x' }, { files: { 'A.java': 'y' } }).message, 'Not yet: the code uses x.')
  assert.match(evaluate({ type: 'console', contains: 'x', label: 'the robot printed x' }, {}).message, /Run the simulation/)
  assert.ok(lessonProblems({ id: 'a', title: 'A', version: 1, steps: [{ id: 'a', title: 'A', text: 'a.md', checks: [{ type: 'compiles', label: 3 }] }] })[0].includes('label must be text'))
})

test('a hal check with sinceEnable passes on a value reached earlier', () => {
  const check = { type: 'hal', device: 'PWM', id: '0', key: '<raw', op: '>', value: 1600 }
  const evidence = { hal: [{ type: 'PWM', device: '0', data: { '<raw': 1500 } }], halSeen: { 'PWM/0/<raw': [1500, 2000, 1500] } }
  assert.equal(evaluate(check, evidence).passed, false)
  assert.equal(evaluate({ ...check, sinceEnable: true }, evidence).passed, true)
  assert.equal(evaluate({ ...check, sinceEnable: true }, { hal: evidence.hal }).passed, false)
  assert.equal(evaluate({ ...check, sinceEnable: true, op: '<', value: 1400 }, evidence).passed, false)
})

test('numbered lines become an ordered list', () => {
  assert.equal(renderMarkdown('1. One\n2. Two\n   more\n- Dot\n\n2026. is a year'), '<ol><li>One</li><li>Two more</li></ol>\n<ul><li>Dot</li></ul>\n<p>2026. is a year</p>')
})

test('lessonState tells a new lesson from a started and a finished one', () => {
  const lesson = {
    id: 'l',
    title: 'L',
    version: 1,
    steps: [
      { id: 'read', title: 'Read', text: 'a.md' },
      { id: 'do', title: 'Do', text: 'b.md', checks: [{ type: 'compiles' }] },
      { id: 'recap', title: 'Recap', text: 'c.md' }
    ]
  }
  assert.equal(lessonState(lesson, null), 'new')
  assert.equal(lessonState(lesson, start(lesson)), 'new')
  assert.equal(lessonState(lesson, { ...start(lesson), lesson: 'other', step: 2 }), 'new')
  assert.equal(lessonState(lesson, { ...start(lesson), step: 1 }), 'started')
  // Every check passed, but the learner has not reached the end
  assert.equal(lessonState(lesson, { ...start(lesson), step: 1, done: ['do'] }), 'started')
  assert.equal(lessonState(lesson, { ...start(lesson), step: 2, done: ['do'] }), 'done')
})

test('an add action must name a file in the starter folder', () => {
  const withAction = (action) => ({ id: 'a', title: 'A', version: 1, steps: [{ id: 's', title: 'S', text: 'steps/s.md', actions: [action] }] })
  assert.deepEqual(lessonProblems(withAction({ type: 'add', file: 'src/main/java/Sim.java', from: 'starter/Sim.java' })), [])
  assert.match(lessonProblems(withAction({ type: 'add', file: 'src/main/java/Sim.java', from: 'solution/Sim.java' }))[0], /starter folder/)
  assert.match(lessonProblems(withAction({ type: 'add', file: 'src/main/java/Sim.java', from: 'starter/../lesson.json' }))[0], /starter folder/)
  assert.match(lessonProblems(withAction({ type: 'add', file: '../Sim.java', from: 'starter/Sim.java' }))[0], /inside the project/)
})

test('a checkpoint must be a list of paths inside the project', () => {
  const withCheckpoint = (checkpoint) => ({ id: 'a', title: 'A', version: 1, checkpoint, steps: [{ id: 's', title: 'S', text: 'steps/s.md' }] })
  assert.deepEqual(lessonProblems(withCheckpoint(['src/main/java/Robot.java'])), [])
  assert.match(lessonProblems(withCheckpoint([]))[0], /checkpoint/)
  assert.match(lessonProblems(withCheckpoint(['../Robot.java']))[0], /checkpoint/)
})

test('progress survives a trip through a file', () => {
  const lesson = { id: 'a', title: 'A', version: 2, steps: [{ id: 'one', title: 'One', text: 'steps/one.md' }, { id: 'two', title: 'Two', text: 'steps/two.md' }] }
  const saved = { a: { lesson: 'a', version: 2, step: 1, done: ['one'], hints: { two: 1 } } }
  const text = exportProgress(saved, new Date('2026-12-30T00:00:00Z'))
  assert.match(text, /"exported": "2026-12-30T00:00:00.000Z"/)
  assert.deepEqual(importProgress(text, [lesson]), { progress: saved, skipped: 0 })
})

test('a progress file is cleaned as it is read', () => {
  const lesson = { id: 'a', title: 'A', version: 2, steps: [{ id: 'one', title: 'One', text: 'steps/one.md' }] }
  const file = (lessons) => JSON.stringify({ format: 'frc-dev-wasm-lesson-progress', version: 1, lessons })
  // A step this lesson does not have, a step number past the end, and a lesson this site does not have
  const result = importProgress(file({ a: { lesson: 'a', version: 2, step: 9, done: ['one', 'gone'], hints: { gone: 3 } }, other: { lesson: 'other', version: 1, step: 0, done: [], hints: {} }, wrong: { lesson: 'a' } }), [lesson])
  assert.deepEqual(result, { progress: { a: { lesson: 'a', version: 2, step: 0, done: ['one'], hints: {} } }, skipped: 2 })
  assert.match(importProgress('not json', [lesson]).problem, /JSON/)
  assert.match(importProgress('{"format":"something else"}', [lesson]).problem, /not a lesson progress file/)
  assert.match(importProgress('null', [lesson]).problem, /not a lesson progress file/)
})

const doubles = (...values) => new Uint8Array(new Float64Array(values).buffer)

test('geometry structs are read by field', () => {
  assert.deepEqual(decodeStruct('struct:Pose2d', doubles(1.5, -2, Math.PI / 2)), { x: 1.5, y: -2, radians: Math.PI / 2, degrees: 90 })
  assert.deepEqual(decodeStruct('struct:Translation2d', doubles(3, 4)), { x: 3, y: 4 })
  assert.deepEqual(decodeStruct('struct:Rotation2d', doubles(-Math.PI)), { radians: -Math.PI, degrees: -180 })
  assert.deepEqual(decodeStruct('struct:ChassisVelocities', doubles(1, 2, 3)), { vx: 1, vy: 2, omega: 3 })
  // A value is often a view into a larger message, at an offset that is not a multiple of 8
  const message = new Uint8Array(19)
  message.set(doubles(3, 4), 3)
  assert.deepEqual(decodeStruct('struct:Translation2d', message.subarray(3)), { x: 3, y: 4 })
  for (const [type, bytes] of [['struct:Pose3d', doubles(1, 2, 3)], ['struct:Pose2d', doubles(1, 2)], ['struct:Pose2d[]', doubles(1, 2, 3)], ['Pose2d', doubles(1, 2, 3)], ['struct:toString', doubles(1)]]) {
    assert.equal(decodeStruct(type, bytes), undefined, type)
  }
})

test('a NetworkTables check can name a struct field', () => {
  const nt = { '/Pose': [{ t: 0, value: { x: 0, y: 0, degrees: 0, radians: 0 } }, { t: 1, value: { x: 2, y: 0, degrees: 90, radians: 1.57 } }], '/Raw': [{ t: 0, value: {} }], '/Number': [{ t: 0, value: 4 }] }
  const run = (topic, field, op, value) => evaluate({ type: 'nt', topic, field, op, value }, { nt })
  assert.equal(run('/Pose', 'x', '>', 1.5).passed, true)
  assert.equal(run('/Pose', 'degrees', '>=', 90).passed, true)
  assert.deepEqual(run('/Pose', 'y', '>', 1), { passed: false, message: 'Not reached yet: /Pose.y > 1.' })
  for (const topic of ['/Raw', '/Number']) assert.match(run(topic, 'x', '!=', 9).message, /has no field x/)
})

test('a NetworkTables check can look at the newest value and at how long it held', () => {
  const series = (...values) => ({ nt: { '/Speed': values.map((value, i) => ({ t: i / 2, value })) } })
  const run = (extra, evidence, op = '==', value = 0) => evaluate({ type: 'nt', topic: '/Speed', op, value, ...extra }, evidence).passed
  const moving = series(0, 5, 5)
  const stopped = series(0, 5, 5, 0, 0, 0)
  assert.equal(run({}, moving), true)
  assert.equal(run({ sinceEnable: true }, moving), true)
  assert.equal(run({ latest: true }, moving), false)
  assert.equal(run({ latest: true }, stopped), true)
  // Held for a second: from the first matching sample to the last, without a break
  assert.equal(run({ forSeconds: 1 }, series(5, 0, 5, 0, 5)), false)
  assert.equal(run({ forSeconds: 1 }, series(5, 0, 0, 0, 5)), true)
  assert.equal(run({ forSeconds: 1, latest: true }, series(5, 0, 0, 0, 5)), false)
  assert.equal(run({ forSeconds: 1, latest: true }, stopped), true)
  assert.equal(run({ forSeconds: 1.5, latest: true }, stopped), false)
  assert.equal(run({ forSeconds: 1, withinSeconds: 1 }, series(5, 0, 0, 0)), false)
  // Nobody saw the value between these samples
  assert.equal(run({ forSeconds: 3 }, { nt: { '/Speed': [{ t: 0, value: 0 }, { t: 60, value: 0 }] } }), false)
  assert.equal(evaluate({ type: 'nt', topic: '/Speed', op: '==', value: 0, latest: true, forSeconds: 2 }, moving).message, 'Not reached yet: /Speed == 0 for 2 s at the end.')
})

test('a long run keeps its first and its newest samples', () => {
  const list = []
  for (let t = 0; t < 10; t++) addSample(list, { t, value: t }, 4)
  assert.equal(list.length, 4)
  assert.deepEqual([list[0].t, list[1].t, list.at(-1).t], [0, 1, 9])
})

test('the fields of a NetworkTables check are validated', () => {
  const problems = (extra) => {
    const l = lesson()
    l.steps[2].checks = [{ type: 'nt', topic: '/a', op: '==', value: 0, ...extra }]
    return lessonProblems(l).join('\n')
  }
  for (const good of [{ field: 'x' }, { latest: true, forSeconds: 1 }, { sinceEnable: true, withinSeconds: 5 }]) assert.equal(problems(good), '')
  assert.match(problems({ field: 'heading' }), /field must be one of x y radians degrees vx vy omega/)
  assert.match(problems({ field: 'x', index: 0 }), /at most one of index and field/)
  assert.match(problems({ sinceEnable: false }), /sinceEnable can only be true/)
  assert.match(problems({ latest: 'yes' }), /latest must be true or false/)
  assert.match(problems({ latest: true, withinSeconds: 5 }), /latest cannot be used with/)
  assert.match(problems({ latest: true, sinceEnable: true }), /latest cannot be used with/)
  assert.match(problems({ forSeconds: 0 }), /forSeconds must be above 0/)
})

const question = { type: 'question', question: 'Which stick drives?', choices: ['The left', 'The `right`'], answer: 0, why: 'The code reads the left stick.' }

test('a question passes on the right choice', () => {
  const answer = (place, extra) => evaluate({ ...question, ...extra }, { answers: { 'Which stick drives?': place } })
  assert.deepEqual(answer(0), { passed: true, message: 'The code reads the left stick.' })
  assert.equal(answer(0, { why: undefined }).message, 'Right: The left')
  assert.deepEqual(answer(1), { passed: false, message: 'Not the right answer: The `right`' })
  assert.deepEqual(evaluate(question, {}), { passed: false, message: 'Choose an answer first: Which stick drives?' })
})

test('a step with a question is done once it is answered', () => {
  const l = lesson()
  l.steps = [{ id: 'ask', title: 'Ask', text: 'steps/ask.md', checks: [question] }]
  assert.deepEqual(lessonProblems(l), [])
  let p = check(l, start(l), { answers: { [question.question]: 1 } }).progress
  assert.equal(isComplete(l, p), false)
  p = check(l, p, { answers: { [question.question]: 0 } }).progress
  assert.equal(isComplete(l, p), true)
})

test('a typed answer passes when it matches', () => {
  const ask = { type: 'answer', question: 'Which amps?', answer: '40', matches: '40(\\.0)?' }
  const answer = (typed, check = ask) => evaluate(check, { answers: { 'Which amps?': typed } })
  assert.deepEqual(answer(' 40.0 '), { passed: true, message: 'Right: `40`' })
  assert.deepEqual(answer('400'), { passed: false, message: 'Not the right answer: 400' })
  assert.equal(answer('40.0', { ...ask, matches: undefined }).passed, false)
  assert.deepEqual(evaluate(ask, {}), { passed: false, message: 'Type an answer first: Which amps?' })
  const l = lesson()
  l.steps[2].checks = [ask]
  assert.deepEqual(lessonProblems(l), [])
  for (const matches of ['41', '(']) {
    l.steps[2].checks = [{ ...ask, matches }]
    assert.match(lessonProblems(l).join(), /matches must be a regular expression that the answer matches/)
  }
})

test('the fields of a question are validated', () => {
  const problems = (...checks) => {
    const l = lesson()
    l.steps[2].checks = checks
    return lessonProblems(l).join('\n')
  }
  assert.match(problems({ ...question, question: '' }), /question must be text/)
  for (const choices of [undefined, ['One'], ['Same', 'Same'], ['One', 2]]) assert.match(problems({ ...question, choices }), /at least two different texts/)
  for (const answer of [undefined, -1, 2, 0.5, 'The left']) assert.match(problems({ ...question, answer }), /answer must be the place of a choice/)
  assert.match(problems({ ...question, label: 'x' }), /a question has no label/)
  assert.match(problems({ ...question, why: 3 }), /why must be text/)
  assert.match(problems(question, question), /asks the same question twice/)
})

test('a layout action names a layout file', () => {
  const problems = (name) => {
    const l = lesson()
    l.steps[1].actions = [{ type: 'layout', name }]
    return lessonProblems(l).join('\n')
  }
  assert.equal(problems('kitbot-field'), '')
  for (const bad of [undefined, '', '../kitbot-field', 'kitbot-field.json']) assert.match(problems(bad), /name must be lower case words joined by hyphens/)
})

test('one line of text is rendered without a paragraph, and escaped', () => {
  assert.equal(renderInline('Use `a<b>` **now** <img>'), 'Use <code>a&lt;b&gt;</code> <strong>now</strong> &lt;img&gt;')
})

test('the result of each test is read from Gradle style output', () => {
  const output = readFileSync(new URL('../../java/junit/test/expected.txt', import.meta.url), 'utf8')
  const results = parseTestResults(output)
  const count = (state) => results.filter((result) => result.state === state).length
  // The totals of the file's last line: 14 tests completed, 6 failed, 2 skipped
  assert.deepEqual([results.length, count('failed'), count('skipped')], [14, 6, 2])
  const named = (name) => results.find((result) => result.name === name)
  assert.equal(named('BasicTest > fails()').message, 'math is hard ==> expected: <3> but was: <2>')
  assert.equal(named('BasicTest > withCause()').message, 'outer')
  assert.equal(named('BasicTest > passes()').message, undefined)
  assert.equal(named('BasicTest > Inner > nestedPasses()').state, 'passed')
  assert.deepEqual(parseTestResults('\u001b[32mArmTest > raises() PASSED\u001b[0m\r\n'), [{ name: 'ArmTest > raises()', state: 'passed' }])
  // What a test prints cannot pass for a result
  assert.deepEqual(parseTestResults('A > prints() STANDARD_OUT\n    A > fake() PASSED\n'), [])
})

test('a unit test check lists its tests', () => {
  const tests = [{ name: 'A > a()', state: 'passed' }, { name: 'A > b()', state: 'failed', message: 'no' }]
  const failing = evaluate({ type: 'junit' }, { junit: { passed: [], failed: [ALL_TESTS], results: { [ALL_TESTS]: tests } } })
  assert.deepEqual(failing, { passed: false, message: '1 test fails.', tests })
  const one = evaluate({ type: 'junit', test: 'A.a', label: 'the arm goes up' }, { junit: { passed: ['A.a'], failed: [], results: { 'A.a': [tests[0]] } } })
  assert.deepEqual(one, { passed: true, message: 'The arm goes up.', tests: [tests[0]] })
  // Nothing ran: the project does not build, or it has no tests
  const none = (passed, failed) => evaluate({ type: 'junit' }, { junit: { passed, failed, results: { [ALL_TESTS]: [] } } })
  assert.match(none([], [ALL_TESTS]).message, /did not run. Read the first error/)
  assert.deepEqual(none([ALL_TESTS], []), { passed: false, message: 'The project has no tests yet.' })
})
