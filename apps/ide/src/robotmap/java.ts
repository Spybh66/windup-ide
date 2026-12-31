// A light reader for Java source: tokens, and the classes, fields and methods they form. The Java language server
// knows more, but it is off by default because it takes over a gigabyte of memory. Code that does not parse is skipped.

export interface Token {
  kind: 'id' | 'num' | 'str' | 'op'
  text: string
  at: number
}

/** Token positions, the end not included. */
export type Range = [start: number, end: number]

export interface Param {
  name: string
  type: string
  varargs: boolean
  at: number
}

/** A method, a constructor or an initializer block. */
export interface Member {
  name: string
  returns: string
  params: Param[]
  constructor_: boolean
  modifiers: string[]
  cls: JavaClass
  at: number
  body?: Range
}

export interface Field {
  name: string
  type: string
  init?: Range
  modifiers: string[]
  cls: JavaClass
  at: number
}

export interface JavaClass {
  name: string
  outer?: JavaClass
  file: JavaFile
  supers: string[]
  /** The parts of a record. */
  parts?: Param[]
  /** The values of an enum, each at its token. */
  constants?: { name: string; at: number }[]
  at: number
  body: Range
  fields: Field[]
  members: Member[]
}

export interface JavaFile {
  path: string
  text: string
  tokens: Token[]
  /** For each bracket, the token it pairs with, else -1. */
  match: Int32Array
  pkg: string
  imports: string[]
  staticImports: string[]
  classes: JavaClass[]
}

const LEXER = /\s+|\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$)|("""[\s\S]*?(?:"""|$)|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?)|((?:\d|\.\d)(?:[\w.]|(?<=[eEpP])[+-])*)|([\p{L}_$][\p{L}\p{N}_$]*)|(->|::|==|!=|<=|>=|&&|\|\||\+\+|--|[-+*/]=|[\s\S])/gu
const MODIFIERS = new Set(['public', 'private', 'protected', 'static', 'final', 'abstract', 'sealed', 'non', 'synchronized', 'native', 'transient', 'volatile', 'strictfp', 'default'])

export function tokenize(text: string): Token[] {
  const tokens: Token[] = []
  for (const m of text.matchAll(LEXER)) {
    const kind = m[1] !== undefined ? 'str' : m[2] !== undefined ? 'num' : m[3] !== undefined ? 'id' : m[4] !== undefined ? 'op' : undefined
    if (kind) tokens.push({ kind, text: m[0], at: m.index })
  }
  return tokens
}

function pair(tokens: Token[]): Int32Array {
  const match = new Int32Array(tokens.length).fill(-1)
  const open: number[] = []
  const closes: Record<string, string> = { ')': '(', ']': '[', '}': '{' }
  tokens.forEach((t, i) => {
    if (t.kind !== 'op') return
    if ('([{'.includes(t.text)) open.push(i)
    else if (closes[t.text]) {
      // A bracket that was never closed must not swallow the rest of the file
      const at = open.findLastIndex((o) => tokens[o].text === closes[t.text])
      if (at < 0) return
      match[i] = open[at]
      match[open[at]] = i
      open.length = at
    }
  })
  return match
}

/** The position after a `<...>` that starts at i. */
function skipAngles(tokens: Token[], i: number, end: number): number {
  let depth = 0
  for (; i < end; i++) {
    if (tokens[i].text === '<') depth++
    else if (tokens[i].text === '>' && --depth === 0) return i + 1
    else if (tokens[i].text === ';') return i
  }
  return i
}

/** The parts of a range between commas outside brackets. `types` also skips commas between `<` and `>`. */
export function splitCommas(file: JavaFile, [start, end]: Range, types = false): Range[] {
  const parts: Range[] = []
  let from = start
  for (let i = start; i < end; i++) {
    const { text } = file.tokens[i]
    if (file.match[i] > i) i = file.match[i]
    else if (text === '<' && (types || afterNew(file, i))) i = skipAngles(file.tokens, i, end) - 1
    else if (text === ',') {
      parts.push([from, i])
      from = i + 1
    }
  }
  if (from < end) parts.push([from, end])
  return parts
}

function afterNew(file: JavaFile, i: number): boolean {
  do i--
  while (i > 0 && (file.tokens[i].kind === 'id' || file.tokens[i].text === '.') && file.tokens[i].text !== 'new')
  return file.tokens[i]?.text === 'new'
}

/** The last name of a type, without type arguments: `Device.CAN` is `CAN`, `Map<A, B>` is `Map`. */
function typeName(file: JavaFile, [start, end]: Range): string {
  let name = ''
  for (let i = start; i < end; i++) {
    if (file.tokens[i].text === '<') i = skipAngles(file.tokens, i, end) - 1
    else if (file.tokens[i].text === '@') i++
    else if (file.tokens[i].kind === 'id' && !MODIFIERS.has(file.tokens[i].text)) name = file.tokens[i].text
  }
  return name
}

function parseParams(file: JavaFile, range: Range): Param[] {
  return splitCommas(file, range, true).map(([s, e]) => ({
    name: file.tokens[e - 1].text,
    type: typeName(file, [s, e - 1]),
    varargs: file.tokens.slice(s, e).filter((t) => t.text === '.').length >= 3,
    at: e - 1
  }))
}

function skipAnnotation(file: JavaFile, i: number): number {
  i += 2
  while (file.tokens[i]?.text === '.') i += 2
  return file.tokens[i]?.text === '(' && file.match[i] > i ? file.match[i] + 1 : i
}

function isTypeStart(file: JavaFile, i: number): boolean {
  const [t, next, after] = [file.tokens[i], file.tokens[i + 1], file.tokens[i + 2]]
  if (t?.kind !== 'id' || next?.kind !== 'id') return false
  return ['class', 'interface', 'enum'].includes(t.text) || (t.text === 'record' && (after?.text === '(' || after?.text === '<'))
}

/** Reads the type that starts at i and returns the position after it. */
function parseType(file: JavaFile, i: number, end: number, outer?: JavaClass): number {
  const kind = file.tokens[i].text
  const cls: JavaClass = { name: file.tokens[i + 1].text, outer, file, supers: [], at: i + 1, body: [i, i], fields: [], members: [] }
  let j = i + 2
  while (j < end && file.tokens[j].text !== '{') {
    const { text } = file.tokens[j]
    if (text === '<') j = skipAngles(file.tokens, j, end)
    else if (text === '(' && kind === 'record' && file.match[j] > j) {
      cls.parts = parseParams(file, [j + 1, file.match[j]])
      j = file.match[j] + 1
    } else if (text === 'extends' || text === 'implements') {
      let to = j + 1
      while (to < end && !['{', 'extends', 'implements', 'permits'].includes(file.tokens[to].text)) to++
      cls.supers.push(...splitCommas(file, [j + 1, to], true).map((r) => typeName(file, r)))
      j = to
    } else j++
  }
  if (j >= end || file.match[j] < 0) return end
  cls.body = [j + 1, file.match[j]]
  file.classes.push(cls)
  parseBody(file, cls, kind === 'enum')
  return cls.body[1] + 1
}

function parseBody(file: JavaFile, cls: JavaClass, isEnum: boolean): void {
  const { tokens, match } = file
  let i = cls.body[0]
  const end = cls.body[1]
  if (isEnum) {
    cls.constants = []
    let first = true
    while (i < end && tokens[i].text !== ';') {
      if (tokens[i].text === '@') {
        i = skipAnnotation(file, i)
        continue
      }
      if (first && tokens[i].kind === 'id') cls.constants.push({ name: tokens[i].text, at: i })
      first = tokens[i].text === ','
      i = match[i] > i ? match[i] + 1 : i + 1
    }
    i++
  }
  while (i < end) {
    const modifiers: string[] = []
    for (;;) {
      if (tokens[i]?.text === '@' && tokens[i + 1]?.text !== 'interface') i = skipAnnotation(file, i)
      else if (tokens[i] && MODIFIERS.has(tokens[i].text)) modifiers.push(tokens[i++].text)
      else break
    }
    if (i >= end) return
    if (tokens[i].text === ';' || tokens[i].text === '@') {
      i++
      continue
    }
    if (tokens[i].text === '{') {
      if (match[i] < 0) return
      cls.members.push({ name: '', returns: '', params: [], constructor_: false, modifiers, cls, at: i, body: [i + 1, match[i]] })
      i = match[i] + 1
      continue
    }
    if (isTypeStart(file, i)) {
      i = parseType(file, i, end, cls)
      continue
    }
    if (tokens[i].text === '<') i = skipAngles(tokens, i, end)
    const start = i
    while (i < end && !['(', '=', ';', '{'].includes(tokens[i].text)) i = tokens[i].text === '<' ? skipAngles(tokens, i, end) : match[i] > i ? match[i] + 1 : i + 1
    if (i >= end) return
    if (tokens[i].text === '(' || tokens[i].text === '{') {
      if (match[i] < 0) return
      const at = i - 1
      const params = tokens[i].text === '(' ? parseParams(file, [i + 1, match[i]]) : (cls.parts ?? [])
      if (tokens[i].text === '(') i = match[i] + 1
      while (i < end && tokens[i].text !== '{' && tokens[i].text !== ';') i = match[i] > i ? match[i] + 1 : i + 1
      const body: Range | undefined = tokens[i]?.text === '{' && match[i] > i ? [i + 1, match[i]] : undefined
      cls.members.push({ name: tokens[at].text, returns: typeName(file, [start, at]), params, constructor_: at === start, modifiers, cls, at, body })
      i = (body ? body[1] : i) + 1
      continue
    }
    const type = typeName(file, [start, i - 1])
    for (;;) {
      const field: Field = { name: tokens[i - 1].text, type, modifiers, cls, at: i - 1 }
      cls.fields.push(field)
      if (tokens[i]?.text === '=') {
        const from = ++i
        const another = () => tokens[i].text === ',' && tokens[i + 1]?.kind === 'id' && ['=', ',', ';'].includes(tokens[i + 2]?.text)
        while (i < end && tokens[i].text !== ';' && !another()) i = match[i] > i ? match[i] + 1 : tokens[i].text === '<' && afterNew(file, i) ? skipAngles(tokens, i, end) : i + 1
        field.init = [from, i]
      }
      if (i >= end || tokens[i].text !== ',') break
      i += 2
    }
    i++
  }
}

export function parseJava(path: string, text: string): JavaFile {
  const tokens = tokenize(text)
  const file: JavaFile = { path, text, tokens, match: pair(tokens), pkg: '', imports: [], staticImports: [], classes: [] }
  let i = 0
  while (i < tokens.length) {
    const { text: word } = tokens[i]
    if (word === 'package' || word === 'import') {
      const isStatic = tokens[i + 1]?.text === 'static'
      let name = ''
      for (i += isStatic ? 2 : 1; i < tokens.length && tokens[i].text !== ';'; i++) name += tokens[i].text
      if (word === 'package') file.pkg = name
      else (isStatic ? file.staticImports : file.imports).push(name)
    } else if (word === '@' && tokens[i + 1]?.text !== 'interface') i = skipAnnotation(file, i)
    else if (isTypeStart(file, i)) i = parseType(file, i, tokens.length)
    else i++
  }
  return file
}

/** The source of a range on one line. */
export function sourceOf(file: JavaFile, [start, end]: Range): string {
  if (start >= end) return ''
  const last = file.tokens[end - 1]
  return file.text
    .slice(file.tokens[start].at, last.at + last.text.length)
    .replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/ (?=[.)])|(?<=\() /g, '')
}

export const contains = (range: Range | undefined, i: number): boolean => !!range && i >= range[0] && i < range[1]
