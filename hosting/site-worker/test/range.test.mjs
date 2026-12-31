// The site Worker over a stand-in for the assets binding that answers as Cloudflare's does: the whole file, whatever
// the Range header says.
import assert from 'node:assert/strict'
import test from 'node:test'
import worker, { parseRange } from '../src/index.js'

const JAR = Uint8Array.from({ length: 1000 }, (_, i) => i % 251)
const ETAG = '"v1"'
let asked

const env = {
  ASSETS: {
    async fetch(request) {
      asked = request
      if (!['GET', 'HEAD'].includes(request.method)) return new Response(null, { status: 405 })
      // As Cloudflare does, with the header that _headers gives the path
      if (!new URL(request.url).pathname.startsWith('/runtime/a')) return new Response(null, { status: 404, headers: { 'cache-control': 'public, max-age=31536000, immutable' } })
      const headers = { etag: ETAG, 'content-type': 'application/java-archive' }
      if (request.headers.get('if-none-match') === ETAG) return new Response(null, { status: 304, headers })
      return new Response(JAR, { headers })
    }
  }
}
const send = (headers = {}, method = 'GET', path = '/runtime/a.jar') => worker.fetch(new Request(`https://ide.example${path}`, { method, headers }), env)
const body = async (response) => new Uint8Array(await response.arrayBuffer())

test('ranges are read as RFC 9110 defines them', () => {
  assert.deepEqual(parseRange('bytes=0-99', 1000), { start: 0, end: 99 })
  assert.deepEqual(parseRange('bytes=990-', 1000), { start: 990, end: 999 })
  assert.deepEqual(parseRange('bytes=-10', 1000), { start: 990, end: 999 })
  assert.deepEqual(parseRange('bytes=-5000', 1000), { start: 0, end: 999 })
  // java-web asks for whole 64 KB blocks, also past the end
  assert.deepEqual(parseRange('bytes=0-65535', 1000), { start: 0, end: 999 })
  for (const header of ['bytes=1000-', 'bytes=1000-1001', 'bytes=5-4', 'bytes=-0']) assert.equal(parseRange(header, 1000), null, header)
  assert.equal(parseRange('bytes=0-', 0), null)
  for (const header of [null, '', 'bytes=-', 'bytes=a-b', 'items=0-1', 'bytes=0-1,5-6']) assert.equal(parseRange(header, 1000), undefined, String(header))
})

test('a range gets status 206 with exactly its bytes', async () => {
  for (const [range, start, end] of [['bytes=100-299', 100, 299], ['bytes=900-', 900, 999], ['bytes=-1', 999, 999], ['bytes=0-65535', 0, 999]]) {
    const response = await send({ range })
    assert.equal(response.status, 206)
    assert.equal(response.headers.get('content-range'), `bytes ${start}-${end}/1000`)
    assert.equal(response.headers.get('content-length'), String(end - start + 1))
    assert.deepEqual(await body(response), JAR.slice(start, end + 1))
  }
  // Compressed bytes would make the range wrong
  assert.equal(asked.headers.get('accept-encoding'), 'identity')
})

test('a range outside the file gets status 416 with the size', async () => {
  const response = await send({ range: 'bytes=1000-' })
  assert.equal(response.status, 416)
  assert.equal(response.headers.get('content-range'), 'bytes */1000')
  assert.equal((await body(response)).length, 0)
})

test('without a usable range the whole file comes back', async () => {
  for (const headers of [{}, { range: 'bytes=0-1,5-6' }, { range: 'bytes=0-9', 'if-range': '"v0"' }]) {
    const response = await send(headers)
    assert.equal(response.status, 200)
    assert.equal(response.headers.get('accept-ranges'), 'bytes')
    assert.deepEqual(await body(response), JAR)
  }
  assert.equal((await send({ range: 'bytes=0-9', 'if-range': ETAG })).status, 206)
})

test('HEAD tells the size, which java-web takes the file length from', async () => {
  const response = await send({ range: 'bytes=0-9' }, 'HEAD')
  assert.equal(response.status, 200)
  assert.equal(response.headers.get('content-length'), '1000')
  assert.equal(response.body, null)
})

test('an unchanged, missing or refused file keeps the answer of the assets', async () => {
  assert.equal((await send({ 'if-none-match': ETAG, range: 'bytes=0-9' })).status, 304)
  assert.equal((await send({}, 'GET', '/runtime/none.jar')).status, 404)
  assert.equal((await send({}, 'HEAD', '/runtime/none.jar')).status, 404)
  assert.equal((await send({}, 'GET', '/none')).status, 404)
  assert.equal((await send({}, 'POST')).status, 405)
})

test('a missing file is never kept by the browser', async () => {
  for (const method of ['GET', 'HEAD']) assert.equal((await send({}, method, '/assets/main-abc123.js')).headers.get('cache-control'), 'no-store', method)
})

test('only released jars are cached without asking again', async () => {
  const policy = async (path) => (await send({ range: 'bytes=0-9' }, 'GET', path)).headers.get('cache-control')
  assert.match(await policy('/runtime/a/wpimath-java-2027.1-1.0-beta.jar'), /max-age=86400/)
  for (const name of ['frcdevwasm-shim.jar', 'lombok-1.18.48-patched.jar', 'org.eclipse.jdt.ls.core_1.61.0.jar']) assert.match(await policy(`/runtime/a/${name}`), /max-age=0/, name)
})
