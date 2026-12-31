// The About dialog's links: where the source of this build is.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { aboutLinks, repositoryPage } from '../src/frc/about.ts'

test('a remote in any common form gives the repository page', () => {
  assert.equal(repositoryPage('https://github.com/owner/repo.git'), 'https://github.com/owner/repo')
  assert.equal(repositoryPage('https://github.com/owner/repo'), 'https://github.com/owner/repo')
  assert.equal(repositoryPage('git@github.com:owner/repo.git\n'), 'https://github.com/owner/repo')
  assert.equal(repositoryPage('owner/repo'), 'https://github.com/owner/repo')
  // A token in the address must not reach the page
  assert.equal(repositoryPage('https://x-access-token:secret@github.com/owner/repo.git'), 'https://github.com/owner/repo')
  assert.equal(repositoryPage(''), undefined)
  assert.equal(repositoryPage('javascript:alert(1)'), undefined)
})

test('the links point at the exact commit of the build', () => {
  const links = aboutLinks('https://github.com/owner/repo.git', '0.9.0 (abc1234)')
  assert.deepEqual(links, { source: 'https://github.com/owner/repo', exact: 'https://github.com/owner/repo/tree/abc1234', license: 'https://github.com/owner/repo/blob/abc1234/LICENSE', privacy: 'https://github.com/owner/repo/blob/abc1234/docs/user/privacy.md', fork: true })
})

test('an unknown source falls back to the upstream project', () => {
  const links = aboutLinks('', '0.9.0 (unknown)')
  assert.equal(links.source, 'https://github.com/Project516/frc-dev-wasm')
  assert.equal(links.exact, undefined)
  assert.equal(links.fork, false)
})
