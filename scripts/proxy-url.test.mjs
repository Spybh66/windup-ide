import assert from 'node:assert/strict'
import { test } from 'node:test'
import { UPSTREAM_PROXY, defaultProxy } from './proxy-url.ts'

test('an unset or empty FRC_PROXY_URL keeps the upstream proxy', () => {
  assert.equal(defaultProxy({}), UPSTREAM_PROXY)
  // What GitHub Actions passes for a repository variable that does not exist
  assert.equal(defaultProxy({ FRC_PROXY_URL: '' }), UPSTREAM_PROXY)
})

test('FRC_PROXY_URL is used without its trailing slash', () => {
  assert.equal(defaultProxy({ FRC_PROXY_URL: ' https://proxy.example.workers.dev/ ' }), 'https://proxy.example.workers.dev')
})

test('an address the page could not use stops the build', () => {
  for (const value of ['proxy.example.com', 'http://proxy.example.com', 'https://proxy.example.com/git']) {
    assert.throws(() => defaultProxy({ FRC_PROXY_URL: value }), /FRC_PROXY_URL/)
  }
})
