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
