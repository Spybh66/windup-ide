// Go to Definition for the project's own code, from the light reader. The Java language server also finds library code
// and overloads by type, so where it runs it answers instead.
import type * as vscode from 'vscode'
import { contains, splitCommas, type JavaClass, type JavaFile } from './java.ts'
import { locate, receiverStart, type Location } from './map.ts'
import { Project, type Place } from './project.ts'
import type { Sources } from './sources.ts'

/** Where the name at a text offset of a file is declared. Empty when it is not in these files. */
export function definitionsAt(project: Project, path: string, offset: number): Location[] {
  const file = project.files.find((f) => f.path === path)
  const token = file?.tokens.findIndex((t) => t.kind === 'id' && t.at <= offset && offset <= t.at + t.text.length) ?? -1
  if (!file || token < 0) return []
  const at = (f: JavaFile, i: number) => locate(f, [i, i + 1])
  const name = file.tokens[token].text
  const place = { file, token }
  const before = file.tokens[token - 1]?.text
  const called = file.tokens[token + 1]?.text === '('
  const args = called && file.match[token + 1] > 0 ? splitCommas(file, [token + 2, file.match[token + 1]]).length : undefined

  // On a declaration: itself, so that VS Code offers its uses
  for (const cls of file.classes) {
    if (cls.at === token || [...cls.fields, ...cls.members, ...(cls.constants ?? []), ...(cls.parts ?? [])].some((d) => d.at === token)) return [at(file, token)]
  }

  if (before === '.' || before === '::') {
    const importLine = importedName(file, token)
    if (importLine) return project.allClasses().filter((c) => qualified(c) === importLine).map((c) => at(c.file, c.at))
    const cls = classBefore(project, file, token - 1)
    return cls ? inClass(project, cls, name, before === '::' || called, args) : []
  }

  const newType = before === 'new' || !called
  if (!called) {
    const local = project.local(name, place)
    if (local) return [at(file, local.at)]
    const param = project.memberAt(place)?.params.find((p) => p.name === name)
    if (param) return [at(file, param.at)]
  }
  if (before !== 'new') {
    for (let cls = project.classAt(place); cls; cls = cls.outer) {
      const found = inClass(project, cls, name, called, args)
      if (found.length) return found
    }
    for (const line of file.staticImports) {
      const parts = line.split('.')
      const last = parts.pop()
      const cls = last === name || last === '*' ? project.findClass(parts.pop() ?? '', file) : undefined
      const found = cls ? inClass(project, cls, name, called, args) : []
      if (found.length) return found
    }
  }
  const cls = newType ? project.findClass(name, file) : undefined
  if (!cls) return []
  const made = before === 'new' && args !== undefined ? cls.members.filter((m) => m.constructor_ && m.params.length === args) : []
  return made.length ? made.map((m) => at(cls.file, m.at)) : [at(cls.file, cls.at)]
}

const qualified = (c: JavaClass): string => (c.outer ? `${qualified(c.outer)}.${c.name}` : `${c.file.pkg}.${c.name}`)

/** The whole name up to a token of an import line. */
function importedName(file: JavaFile, token: number): string | undefined {
  let i = token
  while (file.tokens[i - 1]?.text === '.') i -= 2
  const word = file.tokens[i - 1]?.text === 'static' ? file.tokens[i - 2]?.text : file.tokens[i - 1]?.text
  return word === 'import' ? file.tokens.slice(i, token + 1).map((t) => t.text).join('') : undefined
}

/** A method or field of a class, or of what it extends. */
function inClass(project: Project, start: JavaClass, name: string, method: boolean, args: number | undefined): Location[] {
  const seen = new Set<JavaClass>()
  const queue = [start]
  for (let cls = queue.shift(); cls; cls = queue.shift()) {
    if (seen.has(cls)) continue
    seen.add(cls)
    const { file } = cls
    const at = (i: number) => locate(file, [i, i + 1])
    if (method) {
      const named = cls.members.filter((m) => m.name === name && !m.constructor_)
      const exact = named.filter((m) => m.params.length === args)
      if (named.length) return (exact.length ? exact : named).map((m) => at(m.at))
      const part = args ? undefined : cls.parts?.find((p) => p.name === name)
      if (part) return [at(part.at)]
    } else {
      const field = cls.fields.find((f) => f.name === name) ?? cls.constants?.find((c) => c.name === name) ?? cls.parts?.find((p) => p.name === name)
      if (field) return [at(field.at)]
      const inner = file.classes.find((c) => c.outer === cls && c.name === name)
      if (inner) return [at(inner.at)]
    }
    for (const above of cls.supers) {
      const found = project.findClass(above, file)
      if (found) queue.push(found)
    }
  }
  return []
}

/** The project's class of what stands before a dot: a variable, a class, or the result of a call. */
function classBefore(project: Project, file: JavaFile, dot: number, depth = 0): JavaClass | undefined {
  const { tokens, match } = file
  if (depth > 20) return undefined
  const start = receiverStart(file, dot)
  const place: Place = { file, token: start }
  if (tokens[start]?.text === 'new') {
    const made = project.madeAt(place)
    if (made && made.end === dot - 1) return project.findClass(made.type, file)
  }
  const last = tokens[dot - 1]
  const call = last?.text === ')' && match[dot - 1] >= 0 ? match[dot - 1] - 1 : undefined
  const token = call ?? dot - 1
  if (tokens[token]?.kind !== 'id') return undefined
  const name = tokens[token].text
  const outer = tokens[token - 1]?.text === '.' ? classBefore(project, file, token - 1, depth + 1) : undefined
  if (tokens[token - 1]?.text === '.' && !outer) return undefined
  if (call !== undefined) {
    for (let cls = outer ?? project.classAt(place); cls; cls = outer ? undefined : cls.outer) {
      const [found] = inClass(project, cls, name, true, splitCommas(file, [call + 2, match[call + 1]]).length)
      const member = found && project.allClasses().flatMap((c) => c.members).find((m) => m.cls.file.path === found.path && m.cls.file.tokens[m.at].at === found.start)
      if (member) return project.findClass(member.returns, member.cls.file)
    }
    return undefined
  }
  if (outer) {
    const field = project.field(name, outer)
    return field ? project.findClass(field.type, field.cls.file) : outer.file.classes.find((c) => c.outer === outer && c.name === name)
  }
  if (name === 'super') return project.classAt(place)?.supers.map((s) => project.findClass(s, file)).find((c) => c)
  const field = project.field(name, project.classAt(place))
  const inMethod = project.local(name, place) || project.memberAt(place)?.params.some((p) => p.name === name && contains(project.memberAt(place)?.body, token))
  const type = project.typeOf(name, place)
  return type ? project.findClass(type, !inMethod && field ? field.cls.file : file) : project.findClass(name, file)
}

export function registerDefinitions(api: typeof vscode, sources: Sources): void {
  api.languages.registerDefinitionProvider('java', {
    async provideDefinition(document, position) {
      const path = document.uri.toString()
      const program = await sources.read()
      const own = program.some((f) => f.path === path)
      if (own && api.workspace.getConfiguration('wpilib').get('javaLanguageSupport')) return undefined
      const files = own ? program : [...(await sources.readOthers()).values()].find((group) => group.some((f) => f.path === path))
      if (!files) return undefined
      const found = definitionsAt(new Project(files), path, document.offsetAt(position))
      return Promise.all(
        found.map(async (at) => {
          const uri = api.Uri.parse(at.path)
          const target = await api.workspace.openTextDocument(uri)
          return new api.Location(uri, new api.Range(target.positionAt(at.start), target.positionAt(at.end)))
        })
      )
    }
  })
}
