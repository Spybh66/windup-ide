// A project packed into a link comes back the same, and a link cannot place files outside the project's own.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { MAX_LINK, folderName, isShared, packProject, unpackProject } from '../src/frc/projectLink.ts'

const files = { 'build.gradle': 'plugins {}\n', 'src/main/java/first/robot/Robot.java': 'class Robot { String s = "\u00e9 \u2713"; }\n', '.wpilib/wpilib_preferences.json': '{}' }

test('a packed project comes back the same', async () => {
  const fragment = await packProject({ name: 'KitBot', files })
  assert.match(fragment, /^project=1\.[\w-]+$/, 'nothing in it needs escaping')
  assert.deepEqual(await unpackProject(`#${fragment}`), { name: 'KitBot', files })
})

test('another fragment is no project', async () => {
  for (const fragment of ['', '#', '#section', '#projects=1.abc']) assert.equal(await unpackProject(fragment), undefined, fragment)
})

test('only the files of a robot project are carried', () => {
  for (const path of ['build.gradle', 'settings.gradle', 'src/main/deploy/auto.json', 'vendordeps/Phoenix6.json']) assert.equal(isShared(path), true, path)
  for (const path of ['.git/config', '.vscode/settings.json', 'gradlew', 'src/../.git/config', 'src//a', 'src/a\\..\\b', '/src/a', 'vendordeps/a/b.json', 'src/C:/a', '../src/a']) {
    assert.equal(isShared(path), false, path)
  }
})

test('a link with any other file is refused whole', async () => {
  const fragment = await packProject({ name: 'x', files: { ...files, 'src/../../other/build.gradle': 'x' } })
  await assert.rejects(unpackProject(fragment), /not part of a robot project/)
  await assert.rejects(unpackProject(await packProject({ name: 'x', files: { 'build.gradle': 5 } })), /not part of a robot project/)
  await assert.rejects(unpackProject(await packProject({ name: 'x', files: {} })), /holds no project/)
})

test('a damaged link, a newer one and an oversized one say so', async () => {
  const fragment = await packProject({ name: 'x', files })
  await assert.rejects(unpackProject(fragment.slice(0, -20)), /damaged/)
  await assert.rejects(unpackProject('project=1.!!!'), /damaged/)
  await assert.rejects(unpackProject('project=9.abc'), /another version/)
  await assert.rejects(unpackProject(`project=1.${'a'.repeat(MAX_LINK)}`), /too large/)
  // Repeated text packs small and unpacks large
  const bomb = new Blob([JSON.stringify({ name: 'x', files: { 'build.gradle': 'a'.repeat(6_000_000) } })]).stream().pipeThrough(new CompressionStream('deflate-raw'))
  const packed = Buffer.from(await new Response(bomb).arrayBuffer()).toString('base64url')
  assert.ok(packed.length < MAX_LINK)
  await assert.rejects(unpackProject(`project=1.${packed}`), /too large/)
})

test('a project name is safe as a folder', () => {
  assert.equal(folderName('Kit Bot 2026'), 'Kit-Bot-2026')
  assert.equal(folderName('../..'), 'project')
  assert.equal(folderName('.git'), 'git')
})
