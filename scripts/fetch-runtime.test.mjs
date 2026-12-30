import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parseArgs, repoOfRemote } from './fetch-runtime.mjs'

test('reads the repository of https and ssh remotes', () => {
  assert.equal(repoOfRemote('https://github.com/owner/name.git\n'), 'owner/name')
  assert.equal(repoOfRemote('https://github.com/owner/name'), 'owner/name')
  assert.equal(repoOfRemote('git@github.com:owner/name.git'), 'owner/name')
  assert.equal(repoOfRemote('https://example.com/owner/name.git'), undefined)
})

test('reads options and refuses unknown ones', () => {
  assert.deepEqual(parseArgs([]), {})
  assert.deepEqual(parseArgs(['--repo', 'o/r', '--run', '12']), { repo: 'o/r', run: '12' })
  assert.throws(() => parseArgs(['--nope', 'x']), /usage/)
  assert.throws(() => parseArgs(['--run']), /usage/)
})
