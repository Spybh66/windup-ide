// Answers HTTP Range requests for the site's jars. Workers static assets ignore Range and send the whole file with
// status 200, and their answer to HEAD has no Content-Length, which java-web takes for an empty file.

// Jars with a version in the name, whose content our own build does not write
const RELEASED = /\d\.\d[^/]*\.jar$/
const REBUILT = /-patched\.jar$|\/org\.eclipse\.jdt\.ls\.core_[^/]*$/

// no-transform keeps the bytes uncompressed on the way, since a range counts them as they are in the file.
// Each JVM of a page load reads the released jars again, about a thousand requests for the Java language server, so
// the browser keeps them for a day. That saves requests of the account's daily limit.
const cacheControl = (path) => (RELEASED.test(path) && !REBUILT.test(path) ? 'public, max-age=86400, no-transform' : 'public, max-age=0, must-revalidate, no-transform')

/**
 * The bytes a Range header asks for, both ends included. `undefined` when the header is to be ignored (another unit,
 * several ranges, not a range), `null` when it cannot be satisfied.
 */
export function parseRange(header, size) {
  const match = /^\s*bytes\s*=\s*(\d*)\s*-\s*(\d*)\s*$/i.exec(header ?? '')
  if (!match || (!match[1] && !match[2])) return undefined
  const [, first, last] = match
  const start = first ? Number(first) : Math.max(size - Number(last), 0)
  const end = first && last ? Math.min(Number(last), size - 1) : size - 1
  return start > end ? null : { start, end }
}

export default {
  async fetch(request, env) {
    // Missing files of the whole site come here too. The assets answer them, and refuse other methods.
    if (!['GET', 'HEAD'].includes(request.method)) return env.ASSETS.fetch(request)

    const ask = new Headers({ 'accept-encoding': 'identity' })
    const known = request.headers.get('if-none-match')
    if (known) ask.set('if-none-match', known)
    // Always a GET, because a HEAD would not tell the size
    const asset = await env.ASSETS.fetch(new Request(request.url, { headers: ask }))
    const head = request.method === 'HEAD'
    if (asset.status !== 200 && asset.status !== 304) {
      // The assets put the headers of the path on an error too: a missing /assets file would be kept for a year,
      // and stay missing in that browser after a deploy brings a file of that name
      const refused = new Headers(asset.headers)
      if (asset.status >= 400) refused.set('cache-control', 'no-store')
      return new Response(head ? null : asset.body, { status: asset.status, headers: refused })
    }

    const headers = new Headers(asset.headers)
    headers.set('accept-ranges', 'bytes')
    headers.set('cache-control', cacheControl(new URL(request.url).pathname))
    if (asset.status === 304) return new Response(null, { status: 304, headers })

    // If-Range: the range is wanted only of the version the browser has
    const version = request.headers.get('if-range')
    const wanted = head || (version && version !== headers.get('etag')) ? null : request.headers.get('range')
    if (!wanted && !head) return new Response(asset.body, { headers })

    // At most a few MB: the largest jar of the site is 6 MB
    const bytes = new Uint8Array(await asset.arrayBuffer())
    if (head) {
      headers.set('content-length', String(bytes.length))
      return new Response(null, { headers })
    }
    const range = parseRange(wanted, bytes.length)
    if (range === undefined) return new Response(bytes, { headers })
    if (range === null) {
      headers.set('content-range', `bytes */${bytes.length}`)
      headers.delete('content-length')
      return new Response(null, { status: 416, headers })
    }
    const part = bytes.slice(range.start, range.end + 1)
    headers.set('content-range', `bytes ${range.start}-${range.end}/${bytes.length}`)
    headers.set('content-length', String(part.length))
    return new Response(part, { status: 206, headers })
  }
}
