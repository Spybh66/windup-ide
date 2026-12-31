import assert from 'node:assert/strict'
import http from 'node:http'
import { test } from 'node:test'
import { createBridge, createHandler } from './dev-bridge.mjs'
import { bridgeHost, bridgeTarget, dispatch, stringParam } from '../apps/ide/src/devbridge/protocol.ts'

const TOKEN = 'a'.repeat(32)

test('the page address turns the bridge on, and a lesson turns it off', () => {
  assert.deepEqual(bridgeTarget(`?devBridge=5179:${TOKEN}`), { port: 5179, token: TOKEN })
  assert.equal(bridgeTarget(''), undefined)
  assert.equal(bridgeTarget(`?devBridge=5179:${TOKEN}&lesson=java-basics/01`), undefined)
  assert.equal(bridgeTarget('?devBridge=5179:short'), undefined)
  assert.equal(bridgeTarget(`?devBridge=80:${TOKEN}`), undefined)
  assert.equal(bridgeTarget(`?devBridge=99999:${TOKEN}`), undefined)
  assert.equal(bridgeTarget(`?devBridge=evil.example:${TOKEN}`), undefined)
})

test('dispatch answers, reports failures and names the methods', async () => {
  const handlers = { add: ({ a, b }) => a + b, fail: () => { throw new Error('no') }, nothing: () => undefined }
  assert.deepEqual(await dispatch(handlers, { id: '1', method: 'add', params: { a: 1, b: 2 } }), { id: '1', ok: true, result: 3 })
  assert.deepEqual(await dispatch(handlers, { id: '2', method: 'fail' }), { id: '2', ok: false, error: 'no' })
  assert.deepEqual(await dispatch(handlers, { id: '3', method: 'nothing' }), { id: '3', ok: true, result: null })
  const unknown = await dispatch(handlers, { id: '4', method: 'toString' })
  assert.equal(unknown.ok, false)
  assert.match(unknown.error, /Methods: add, fail, nothing/)
  assert.throws(() => stringParam({}, 'path'), /path must be a string/)
})

test('a call waits for the page and gets its answer', async () => {
  const bridge = createBridge({ pollMs: 1000, callMs: 1000 })
  const answer = bridge.call('ping')
  const [request] = await bridge.poll()
  assert.equal(request.method, 'ping')
  assert.equal(bridge.result({ id: request.id, ok: true, result: 'pong' }), true)
  assert.deepEqual(await answer, { id: request.id, ok: true, result: 'pong' })
  assert.equal(bridge.result({ id: request.id, ok: true, result: 'again' }), false)
})

test('a poll that waits gets the next call, and an idle poll ends empty', async () => {
  const bridge = createBridge({ pollMs: 30, callMs: 1000 })
  assert.deepEqual(await bridge.poll(), [])
  const poll = bridge.poll()
  const answer = bridge.call('sim.status')
  const [request] = await poll
  bridge.result({ id: request.id, ok: true, result: 'running' })
  assert.equal((await answer).result, 'running')
})

test('a first poll answers at once', async () => {
  const bridge = createBridge({ pollMs: 60000, callMs: 1000 })
  assert.deepEqual(await bridge.poll(true), [])
})

test('a call with no page ends with an error', async () => {
  const bridge = createBridge({ pollMs: 20, callMs: 20 })
  const answer = await bridge.call('ping')
  assert.equal(answer.ok, false)
  assert.match(answer.error, /no page answered/)
  // A page that attaches afterwards is not handed the call
  assert.deepEqual(await bridge.poll(true), [])
})

test('only a site on this computer can be driven', () => {
  for (const host of ['localhost', '127.0.0.1', '[::1]', 'app.localhost']) assert.equal(bridgeHost(host), true, host)
  for (const host of ['windup-ide.team3467.workers.dev', 'localhost.example.com', 'example.com']) assert.equal(bridgeHost(host), false, host)
})

test('the server wants the token and allows the page origin', async () => {
  const bridge = createBridge({ pollMs: 20, callMs: 20 })
  const server = http.createServer(createHandler(bridge, TOKEN))
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const base = `http://127.0.0.1:${server.address().port}`
  try {
    const refused = await fetch(`${base}/poll`, { method: 'POST', body: '{}' })
    assert.equal(refused.status, 403)
    const preflight = await fetch(`${base}/poll`, { method: 'OPTIONS', headers: { origin: 'https://ide.example' } })
    assert.equal(preflight.status, 204)
    assert.equal(preflight.headers.get('access-control-allow-origin'), 'https://ide.example')
    assert.equal(preflight.headers.get('access-control-allow-private-network'), 'true')
    const poll = await fetch(`${base}/poll`, { method: 'POST', headers: { 'x-dev-bridge-token': TOKEN }, body: '{}' })
    assert.deepEqual(await poll.json(), [])
    const call = await fetch(`${base}/call`, { method: 'POST', headers: { 'x-dev-bridge-token': TOKEN }, body: JSON.stringify({ method: 'ping' }) })
    assert.equal((await call.json()).ok, false)
  } finally {
    server.close()
  }
})
