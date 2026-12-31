import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { checkLessons } from './check-lessons.mjs'

function tree(files) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'lessons-'))
  for (const [file, content] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true })
    fs.writeFileSync(path.join(root, file), typeof content === 'string' ? content : JSON.stringify(content))
  }
  return root
}
const lesson = (id, extra = {}) => ({ id, title: id, version: 1, steps: [{ id: 'a', title: 'A', text: 'steps/a.md' }], ...extra })

test('the lessons of this repository are valid', () => {
  assert.deepEqual(checkLessons(path.resolve(import.meta.dirname, '..', 'lessons')), [])
})

test('a valid tree has no problems', () => {
  const root = tree({
    't/track.json': { id: 't', title: 'T', lessons: ['01-a', '02-b'] },
    't/01-a/lesson.json': lesson('a'),
    't/01-a/steps/a.md': '# A\n',
    't/02-b/lesson.json': lesson('b', { prerequisites: ['a'] }),
    't/02-b/steps/a.md': '# B\n'
  })
  assert.deepEqual(checkLessons(root), [])
})

test('problems name the file', () => {
  const root = tree({
    't/track.json': { id: 'other', title: 'T', lessons: ['01-a', '02-b', '03-c'] },
    't/01-a/lesson.json': lesson('a', { prerequisites: ['b'] }),
    't/01-a/steps/a.md': 'no heading\n',
    't/02-b/lesson.json': lesson('a'),
    't/03-c/lesson.json': '{ broken',
    't/04-d/lesson.json': lesson('d'),
    'u/readme.txt': 'no track file'
  })
  const problems = checkLessons(root).map((p) => p.replace(root, '').replaceAll('\\', '/'))
  for (const expected of [
    '/t/track.json: id must be the folder name t',
    '/t/track.json: lessons does not list the folder 04-d',
    '/t/01-a/lesson.json: prerequisite b is not an earlier lesson of this track',
    '/t/01-a/steps/a.md: must start with a "# " heading',
    '/t/02-b/lesson.json: id a is also used by',
    '/t/02-b/lesson.json: step a names steps/a.md, which is missing',
    '/t/03-c/lesson.json: is not valid JSON',
    '/u/track.json: is missing'
  ]) {
    assert.ok(problems.some((p) => p.startsWith(expected)), `missing: ${expected}\n${problems.join('\n')}`)
  }
  assert.match(checkLessons(path.join(root, 'none'))[0], /has no tracks/)
})

test('a track can hand out the shared files of another track', () => {
  const files = (shared) => ({
    't/track.json': { id: 't', title: 'T', lessons: ['01-a'] },
    't/shared/Main.java': 'class Main {}\n',
    't/01-a/lesson.json': lesson('a'),
    't/01-a/steps/a.md': '# A\n',
    'u/track.json': { id: 'u', title: 'U', lessons: ['01-b'], ...shared },
    'u/01-b/lesson.json': lesson('b', { checkpoint: ['Main.java'] }),
    'u/01-b/steps/a.md': '# B\n'
  })
  assert.deepEqual(checkLessons(tree(files({ shared: 't' }))), [])
  assert.match(checkLessons(tree(files({}))).join(), /checkpoint names Main.java/)
  assert.match(checkLessons(tree(files({ shared: 'x' }))).join(), /shared must name a track/)
})

test('source checks must pass on the solution', () => {
  const checked = (contains) => lesson('a', { steps: [{ id: 'a', title: 'A', text: 'steps/a.md', checks: [{ type: 'source', file: 'A.java', contains }] }] })
  const files = { 't/track.json': { id: 't', title: 'T', lessons: ['01-a'] }, 't/01-a/steps/a.md': '# A\n' }
  assert.deepEqual(checkLessons(tree({ ...files, 't/01-a/lesson.json': checked('int a'), 't/01-a/solution/A.java': 'int a = 1;' })), [])
  assert.match(checkLessons(tree({ ...files, 't/01-a/lesson.json': checked('int b'), 't/01-a/solution/A.java': 'int a = 1;' }))[0], /step a has a source check that fails on the solution/)
  assert.match(checkLessons(tree({ ...files, 't/01-a/lesson.json': checked('int a') }))[0], /which the solution folder does not have/)
})

test('a standalone lesson does not continue the lesson before it, and its solution changes its checkpoint', () => {
  const files = {
    't/track.json': { id: 't', title: 'T', lessons: ['01-a', '02-b', '03-c'] },
    't/01-a/steps/a.md': '# A\n',
    't/02-b/steps/a.md': '# B\n',
    't/03-c/steps/a.md': '# C\n',
    't/01-a/lesson.json': lesson('a', { steps: [{ id: 'a', title: 'A', text: 'steps/a.md', checks: [{ type: 'source', file: 'A.java', contains: 'int a' }] }] }),
    't/01-a/solution/A.java': 'int a;',
    't/02-b/checkpoint/A.java': 'int broken;',
    't/02-b/solution/A.java': 'int b;',
    't/03-c/checkpoint/A.java': 'int c;'
  }
  const second = (extra) => lesson('b', { checkpoint: ['A.java'], ...extra, steps: [{ id: 'a', title: 'A', text: 'steps/a.md', checks: [{ type: 'source', file: 'A.java', contains: 'int b' }] }] })
  const third = lesson('c', { checkpoint: ['A.java'] })
  assert.deepEqual(checkLessons(tree({ ...files, 't/02-b/lesson.json': second({ standalone: true }), 't/03-c/lesson.json': third })), [])
  assert.equal(checkLessons(tree({ ...files, 't/02-b/lesson.json': second({}), 't/03-c/lesson.json': third })).length, 2)
  assert.match(checkLessons(tree({ ...files, 't/02-b/lesson.json': second({ standalone: true }), 't/02-b/checkpoint/A.java': 'int b;', 't/03-c/lesson.json': third }))[0], /differs from the checkpoint/)
  assert.ok(checkLessons(tree({ ...files, 't/02-b/lesson.json': lesson('b', { standalone: true }), 't/03-c/lesson.json': third })).some((problem) => /standalone: needs a checkpoint/.test(problem)))
})

test('a layout action must name an AdvantageScope layout of the track', () => {
  const files = {
    't/track.json': { id: 't', title: 'T', lessons: ['01-a'] },
    't/01-a/steps/a.md': '# A\n',
    't/01-a/lesson.json': lesson('a', { steps: [{ id: 'a', title: 'A', text: 'steps/a.md', actions: [{ type: 'layout', name: 'field' }] }] })
  }
  assert.deepEqual(checkLessons(tree({ ...files, 't/layouts/field.json': { sidebar: { width: 300, expanded: [] }, tabs: { selected: 0, tabs: [] } } })), [])
  assert.match(checkLessons(tree(files))[0], /opens the layout field, and .*field\.json is missing/)
  assert.match(checkLessons(tree({ ...files, 't/layouts/field.json': { tabs: [] } }))[0], /field\.json: is not an AdvantageScope layout/)
})

test('a visual with a problem is reported with its file and line', () => {
  const root = tree({
    't/track.json': { id: 't', title: 'T', lessons: ['01-a'] },
    't/01-a/lesson.json': lesson('a'),
    't/01-a/steps/a.md': '# A\n\n```visual x-stance\npush: 500\n```\n'
  })
  const problems = checkLessons(root)
  assert.equal(problems.length, 2)
  assert.match(problems[0], /a\.md: line 3: push must be a number from -180 to 180$/)
  assert.match(problems[1], /line 3: needs a description/)
})

test('videos must be there, small enough and used', () => {
  const step = (file) => `# A\n\n\`\`\`visual video\ndescription: D.\nfile: media/${file}\n\`\`\`\n`
  const files = (file) => ({ 't/track.json': { id: 't', title: 'T', lessons: ['01-a'] }, 't/01-a/lesson.json': lesson('a'), 't/01-a/steps/a.md': step(file) })
  assert.deepEqual(checkLessons(tree({ ...files('a.webm'), 't/01-a/media/a.webm': 'x' })), [])
  assert.match(checkLessons(tree(files('a.webm'))).join('\n'), /shows media\/a\.webm, which is missing$/)
  const problems = checkLessons(tree({ ...files('a.webm'), 't/01-a/media/a.webm': 'x'.repeat(3_100_000), 't/01-a/media/b.webm': 'x' })).join('\n')
  assert.match(problems, /a\.webm: is 3\.1 MB, and a video can have 3 MB/)
  assert.match(problems, /b\.webm: no step shows it/)
})

test('a code link must find its text in the finished code', () => {
  const step = (text) => `# A\n\n[x][a]\n\n\`\`\`links\na: code src/A.java ${text}\n\`\`\`\n`
  const files = (text) => ({ 't/track.json': { id: 't', title: 'T', lessons: ['01-a'] }, 't/01-a/lesson.json': lesson('a'), 't/01-a/steps/a.md': step(text) })
  const solution = { 't/01-a/solution/src/A.java': 'class A { int  speed = 3; }' }
  assert.deepEqual(checkLessons(tree({ ...files('int speed = 3;'), ...solution })), [])
  assert.match(checkLessons(tree({ ...files('int speed = 4;'), ...solution })).join(), /the link a looks for "int speed = 4;", which is not in src\/A\.java/)
  assert.match(checkLessons(tree(files('x'))).join(), /the link a names src\/A\.java, which neither/)
})
