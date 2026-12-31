// A robot project packed into the part of a link after the #, which browsers never send to a server.
// No vscode imports, so Node tests can load it.

export interface LinkedProject {
  name: string
  /** Text files by path in the project. */
  files: Record<string, string>
}

const PARAM = 'project'
const VERSION = '1'
/** The longest link that is made or opened, in characters. */
export const MAX_LINK = 100_000
// Unpacked, so a small link cannot fill the memory
const MAX_TEXT = 5_000_000

// The files that make a robot project. Settings, git data and scripts of a stranger stay out.
const SHARED = /^(?:src\/.+|vendordeps\/[^/]+\.json|\.wpilib\/wpilib_preferences\.json|build\.gradle|settings\.gradle)$/

/** True for a project file a link carries. */
export function isShared(path: string): boolean {
  return SHARED.test(path) && !/[\\:\u0000-\u001f]/.test(path) && path.split('/').every((part) => part !== '' && part !== '.' && part !== '..')
}

/** A project name that is safe as a folder, or `project` when nothing is left of it. */
export function folderName(name: string): string {
  return name.replace(/[^\w.-]/g, '-').replace(/^[.-]+/, '').slice(0, 60) || 'project'
}

async function through(bytes: Uint8Array<ArrayBuffer>, stream: CompressionStream | DecompressionStream, limit: number): Promise<Uint8Array> {
  const reader = new Blob([bytes]).stream().pipeThrough(stream).getReader()
  const chunks: Uint8Array[] = []
  let size = 0
  for (let next = await reader.read(); !next.done; next = await reader.read()) {
    size += next.value.length
    if (size > limit) {
      await reader.cancel()
      throw new Error('The project in the link is too large.')
    }
    chunks.push(next.value)
  }
  const all = new Uint8Array(size)
  let at = 0
  for (const chunk of chunks) {
    all.set(chunk, at)
    at += chunk.length
  }
  return all
}

/** The fragment that holds a project, without the #. */
export async function packProject(project: LinkedProject): Promise<string> {
  const text = new TextEncoder().encode(JSON.stringify(project))
  if (text.length > MAX_TEXT) throw new Error('The project is too large for a link.')
  const packed = await through(text, new CompressionStream('deflate-raw'), Infinity)
  let binary = ''
  for (const byte of packed) binary += String.fromCharCode(byte)
  const fragment = `${PARAM}=${VERSION}.${btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`
  if (fragment.length > MAX_LINK) throw new Error('The project is too large for a link.')
  return fragment
}

/** The project of an address's fragment, or undefined when it holds none. Throws when the link is damaged. */
export async function unpackProject(fragment: string): Promise<LinkedProject | undefined> {
  const value = new RegExp(`^#?${PARAM}=(.*)$`, 's').exec(fragment)?.[1]
  if (value === undefined) return undefined
  if (value.length > MAX_LINK) throw new Error('The project in the link is too large.')
  if (!value.startsWith(`${VERSION}.`)) throw new Error('The link was made by another version of this page.')
  let project: Partial<LinkedProject>
  try {
    const binary = atob(value.slice(VERSION.length + 1).replace(/-/g, '+').replace(/_/g, '/'))
    const text = await through(Uint8Array.from(binary, (char) => char.charCodeAt(0)), new DecompressionStream('deflate-raw'), MAX_TEXT)
    project = JSON.parse(new TextDecoder().decode(text)) as Partial<LinkedProject>
  } catch (error) {
    if (error instanceof Error && error.message.includes('too large')) throw error
    throw new Error('The link is damaged. Part of it may have been cut off when it was sent.')
  }
  const files = typeof project?.files === 'object' && project.files !== null ? Object.entries(project.files) : []
  if (typeof project?.name !== 'string' || files.length === 0) throw new Error('The link holds no project.')
  for (const [path, text] of files) if (!isShared(path) || typeof text !== 'string') throw new Error('The link holds a file that is not part of a robot project.')
  return { name: folderName(project.name), files: Object.fromEntries(files) }
}
