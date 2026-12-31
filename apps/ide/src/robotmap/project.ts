// Looks up names and works out numbers across a project's Java files: which constant a port comes from, also when it
// passes through the constructors of the team's own classes.
import { contains, parseJava, splitCommas, type Field, type JavaClass, type JavaFile, type Member, type Range } from './java.ts'

export interface Place {
  file: JavaFile
  token: number
}

/** The constant a number was written in, if it has one. */
export interface Named {
  value: number | string
  from?: Field
  /** The number itself in the source, when it was written out and not worked out from others. */
  literal?: Literal
}

/** Where a number is written, as offsets in its file. */
export interface Literal {
  path: string
  start: number
  end: number
}

/** An object as the code that makes it: `new Device.CAN(4, "rio")`, with the values later `withX` calls set. */
interface Made {
  type: string
  args: Range[]
  place: Place
  env: Env
  set: Map<string, () => Value>
  /** The constant that holds it, which names the numbers it was made with. */
  from?: Field
}

type Value = { named: Named } | { made: Made } | { cls: JavaClass } | { missing: 'parameter' | 'unknown' }
type Env = ReadonlyMap<string, () => Value>

export interface Call {
  place: Place
  args: Range[]
}

export interface Resolved<T> {
  result: T
  /** The calls the value came through, innermost first. */
  through: Call[]
}

const UNKNOWN: Value = { missing: 'unknown' }
const PARAMETER: Value = { missing: 'parameter' }
const NO_ENV: Env = new Map()
// Deep enough for a motor in a hardware layer in a module in a drive, and small enough to stay quick
const MAX_DEPTH = 6
const MAX_CALLS = 40
// The arguments that CTRE's Tuner X gives this method in the swerve project it writes
const TUNER_MODULE = ['SteerMotorId', 'DriveMotorId', 'EncoderId']

export class Project {
  readonly files: JavaFile[]
  private readonly classes = new Map<string, JavaClass[]>()
  private readonly made = new Map<string, Call[]>()
  private readonly called = new Map<string, Call[]>()

  constructor(files: JavaFile[]) {
    this.files = files
    for (const file of files) {
      for (const cls of file.classes) push(this.classes, cls.name, cls)
      file.tokens.forEach((t, i) => {
        if (t.kind !== 'id') return
        if (t.text === 'new') {
          const made = this.madeAt({ file, token: i })
          if (made) push(this.made, made.type, { place: { file, token: i }, args: made.args })
        } else if (file.tokens[i + 1]?.text === '(' && file.match[i + 1] > 0) push(this.called, t.text, { place: { file, token: i }, args: splitCommas(file, [i + 2, file.match[i + 1]]) })
      })
    }
  }

  allClasses(): JavaClass[] {
    return this.files.flatMap((f) => f.classes)
  }

  /** Every `new Type(...)` of a type name. */
  creations(type: string): Call[] {
    return this.made.get(type) ?? []
  }

  /** Every call of a method name, on whatever object. */
  calls(name: string): Call[] {
    return this.called.get(name) ?? []
  }

  /** The type and arguments of the `new` at a token. */
  madeAt({ file, token }: Place): { type: string; args: Range[]; end: number } | undefined {
    let type = ''
    let i = token + 1
    let angles = 0
    for (; i < file.tokens.length; i++) {
      const t = file.tokens[i]
      if (t.text === '<') angles++
      else if (t.text === '>') angles--
      else if (angles > 0) continue
      else if (t.kind === 'id') type = t.text
      else if (t.text !== '.') break
    }
    if (file.tokens[i]?.text !== '(' || file.match[i] < 0) return undefined
    return { type, args: splitCommas(file, [i + 1, file.match[i]]), end: file.match[i] }
  }

  classAt({ file, token }: Place): JavaClass | undefined {
    // The innermost class that holds the token starts last
    return file.classes.filter((c) => contains(c.body, token)).sort((a, b) => b.body[0] - a.body[0])[0]
  }

  memberAt(place: Place): Member | undefined {
    return this.classAt(place)?.members.find((m) => contains(m.body, place.token))
  }

  /** The project's class of a name, as seen from a file. */
  findClass(name: string, from: JavaFile): JavaClass | undefined {
    const found = this.classes.get(name) ?? []
    if (found.length < 2) return found[0]
    const qualified = (c: JavaClass): string => (c.outer ? `${qualified(c.outer)}.${c.name}` : `${c.file.pkg}.${c.name}`)
    return found.find((c) => c.file === from) ?? found.find((c) => from.imports.includes(qualified(c))) ?? found.find((c) => c.file.pkg === from.pkg && !c.outer)
  }

  /** Whether a class is one of these types, itself or through the project's own classes. */
  isA(cls: JavaClass | undefined, types: ReadonlySet<string>, seen = new Set<JavaClass>()): boolean {
    if (!cls || seen.has(cls)) return false
    seen.add(cls)
    return cls.supers.some((s) => types.has(s) || this.isA(this.findClass(s, cls.file), types, seen))
  }

  field(name: string, cls: JavaClass | undefined): Field | undefined {
    for (let c = cls; c; c = c.outer) {
      const seen = new Set<JavaClass>()
      for (let s: JavaClass | undefined = c; s && !seen.has(s); s = s.supers.map((n) => this.findClass(n, s!.file)).find((x) => x)) {
        seen.add(s)
        const field = s.fields.find((f) => f.name === name)
        if (field) return field
      }
    }
    for (const line of cls?.file.staticImports ?? []) {
      const parts = line.split('.')
      const last = parts.pop()
      if (last === name || last === '*') {
        const field = this.findClass(parts.pop() ?? '', cls!.file)?.fields.find((f) => f.name === name)
        if (field) return field
      }
    }
    return undefined
  }

  /** A local variable declared before the token in the same method. */
  local(name: string, place: Place): { type: string; at: number; init?: Range } | undefined {
    const body = this.memberAt(place)?.body
    if (!body) return undefined
    const { tokens, match } = place.file
    for (let i = place.token - 1; i > body[0]; i--) {
      if (tokens[i].text !== name || !['=', ';', ':'].includes(tokens[i + 1]?.text)) continue
      const before = tokens[i - 1]
      if (!(before.kind === 'id' && before.text !== 'return') && before.text !== '>' && before.text !== ']') continue
      let end = i + 2
      while (end < body[1] && tokens[end].text !== ';') end = match[end] > end ? match[end] + 1 : end + 1
      let at = i - 1
      for (let depth = 0; at > body[0]; at--) {
        if (tokens[at].text === '>') depth++
        else if (tokens[at].text === '<') depth--
        else if (depth === 0 && tokens[at].kind === 'id') break
      }
      return { type: tokens[at].text, at: i, init: tokens[i + 1].text === '=' ? [i + 2, end] : undefined }
    }
    return undefined
  }

  /** The type name of a variable, or of the object that a `var` or an interface variable is given. */
  typeOf(name: string, place: Place): string | undefined {
    if (name === 'this') return this.classAt(place)?.name
    const local = this.local(name, place)
    if (local) return local.type === 'var' && local.init && place.file.tokens[local.init[0]].text === 'new' ? this.madeAt({ file: place.file, token: local.init[0] })?.type : local.type
    const param = this.memberAt(place)?.params.find((p) => p.name === name)
    return param?.type ?? this.field(name, this.classAt(place))?.type
  }

  private evaluate(file: JavaFile, range: Range, env: Env, depth = 0): Value {
    let [start, end] = range
    const { tokens, match } = file
    if (depth > 24) return UNKNOWN
    while (tokens[start]?.text === '(' && match[start] === end - 1) {
      start++
      end--
    }
    if (start >= end) return UNKNOWN
    const next = (r: Range) => this.evaluate(file, r, env, depth + 1)
    if (tokens[start].text === '(' && ['int', 'double', 'long', 'byte'].includes(tokens[start + 1]?.text) && match[start] === start + 2) return next([start + 3, end])

    // The operator that is applied last splits the expression
    for (const operators of ['+-', '*/']) {
      for (let i = end - 1; i > start; i--) {
        if (match[i] >= 0 && match[i] < i) i = match[i]
        else if (tokens[i].kind === 'op' && operators.includes(tokens[i].text) && (tokens[i - 1].kind !== 'op' || tokens[i - 1].text === ')')) {
          const [a, b] = [next([start, i]), next([i + 1, end])]
          if ('missing' in a) return a
          if ('missing' in b) return b
          if (!('named' in a) || !('named' in b)) return UNKNOWN
          const [x, y] = [a.named.value, b.named.value]
          const op = tokens[i].text
          if (typeof x !== 'number' || typeof y !== 'number') return op === '+' ? { named: { value: `${x}${y}` } } : UNKNOWN
          return { named: { value: op === '+' ? x + y : op === '-' ? x - y : op === '*' ? x * y : Math.trunc(x / y) } }
        }
      }
    }
    if (tokens[start].text === '-') {
      const value = next([start + 1, end])
      if (!('named' in value) || typeof value.named.value !== 'number') return value
      const literal = end === start + 2 && value.named.literal ? { ...value.named.literal, start: tokens[start].at } : undefined
      return { named: { value: -value.named.value, literal } }
    }

    const first = tokens[start]
    let value: Value
    let i = start + 1
    if (first.kind === 'num') value = { named: { value: Number(first.text.replace(/_/g, '').replace(/^(?!0x)(.*)[lLfFdD]$/, '$1')), literal: { path: file.path, start: first.at, end: first.at + first.text.length } } }
    else if (first.kind === 'str') value = { named: { value: first.text.slice(1, -1) } }
    else if (first.text === 'new') {
      const made = this.madeAt({ file, token: start })
      if (!made) return UNKNOWN
      value = { made: { type: made.type, args: made.args, place: { file, token: start }, env, set: new Map() } }
      i = made.end + 1
    } else if (first.kind !== 'id') return UNKNOWN
    // CTRE's copy of another set of gains holds the same numbers
    else if (first.text === 'SlotConfigs' && tokens[i + 1]?.text === 'from' && tokens[i + 2]?.text === '(') {
      value = next([i + 3, match[i + 2]])
      i = match[i + 2] + 1
    }
    else if (first.text === 'this' && tokens[i]?.text === '.') {
      value = this.lookUp(tokens[i + 1].text, { file, token: start }, NO_ENV, depth, true)
      i += 2
    } else if (tokens[i]?.text === '(') return UNKNOWN
    else value = this.lookUp(first.text, { file, token: start }, env, depth)

    while (i < end) {
      if (tokens[i].text === '[') return 'missing' in value ? value : UNKNOWN
      if (tokens[i].text !== '.' || tokens[i + 1]?.kind !== 'id') return UNKNOWN
      const name = tokens[i + 1].text
      const call = tokens[i + 2]?.text === '(' && match[i + 2] > 0 ? splitCommas(file, [i + 3, match[i + 2]]) : undefined
      i = call ? match[i + 2] + 1 : i + 2
      value = this.memberOf(value, name, call, { file, token: start }, env, depth)
    }
    return value
  }

  private lookUp(name: string, place: Place, env: Env, depth: number, onlyField = false): Value {
    if (!onlyField) {
      const local = this.local(name, place)
      if (local) return local.init ? this.evaluate(place.file, local.init, env, depth + 1) : UNKNOWN
      const given = env.get(name)
      if (given) return given()
      if (this.memberAt(place)?.params.some((p) => p.name === name)) return PARAMETER
    }
    const field = this.field(name, this.classAt(place))
    if (field) return this.valueOf(field, depth)
    const cls = this.findClass(name, place.file)
    return cls ? { cls } : UNKNOWN
  }

  private valueOf(field: Field, depth = 0): Value {
    if (!field.init) return UNKNOWN
    const value = this.evaluate(field.cls.file, field.init, NO_ENV, depth + 1)
    if ('made' in value) return { made: { ...value.made, from: value.made.from ?? field } }
    return 'named' in value ? { named: { ...value.named, from: field } } : value
  }

  private memberOf(value: Value, name: string, call: Range[] | undefined, place: Place, env: Env, depth: number): Value {
    if ('missing' in value && value.missing === 'parameter') return value
    if (call && name === 'createModuleConstants') {
      const set = new Map(TUNER_MODULE.map((key, i) => [key, () => (call[i] ? this.evaluate(place.file, call[i], env, depth + 1) : UNKNOWN)]))
      const before = 'made' in value ? value.made.set : []
      return { made: { type: 'SwerveModuleConstants', args: call, place, env, set: new Map([...before, ...set]) } }
    }
    if ('cls' in value && !call) {
      const field = value.cls.fields.find((f) => f.name === name)
      if (field) return this.valueOf(field, depth)
      const cls = value.cls.file.classes.find((c) => c.name === name && c.outer === value.cls)
      return cls ? { cls } : UNKNOWN
    }
    if (!('made' in value)) return UNKNOWN
    const made = this.fullRecord(value.made)
    // withKP(5) sets kP
    const given = made.set.get(name) ?? made.set.get(name[0].toUpperCase() + name.slice(1))
    if (given && !call) return given()
    const argument = (i: number) => (made.args[i] ? this.evaluate(made.place.file, made.args[i], made.env, depth + 1) : UNKNOWN)
    if (call?.length === 1 && /^with[A-Z]/.test(name)) return { made: { ...made, set: new Map([...made.set, [name.slice(4), () => this.evaluate(place.file, call[0], env, depth + 1)]]) } }
    if (call?.length === 0 && made.type === 'CANBus' && name === 'getName') return argument(0)
    const part = this.findClass(made.type, made.place.file)?.parts?.findIndex((p) => p.name === name) ?? -1
    if (part < 0) return UNKNOWN
    const held = argument(part)
    return 'named' in held && !held.named.from ? { named: { ...held.named, from: made.from } } : held
  }

  /** A record made with one of its shorter constructors, `this(p, i, d, 0.0)`, as if it had been given every part. */
  private fullRecord(made: Made): Made {
    const cls = this.findClass(made.type, made.place.file)
    if (!cls?.parts || cls.parts.length === made.args.length) return made
    const short = cls.members.find((m) => m.constructor_ && m.body && m.params.length === made.args.length)
    if (!short?.body) return made
    const { file } = cls
    const token = short.body[0]
    if (file.tokens[token]?.text !== 'this' || file.tokens[token + 1]?.text !== '(') return made
    const env: Env = new Map(short.params.map((p, i) => [p.name, () => this.evaluate(made.place.file, made.args[i], made.env)]))
    return { ...made, args: splitCommas(file, [token + 2, file.match[token + 1]]), place: { file, token }, env }
  }

  /** The number or text of an expression, or the first argument of the object it makes (a CANBus by its name). */
  private read(file: JavaFile, range: Range, env: Env): Named | 'parameter' | undefined {
    let value = this.evaluate(file, range, env)
    if ('made' in value && value.made.type === 'CANBus' && value.made.args[0]) value = this.evaluate(value.made.place.file, value.made.args[0], value.made.env)
    if ('named' in value) return value.named
    return 'missing' in value && value.missing === 'parameter' ? 'parameter' : undefined
  }

  /** The calls that run a method or constructor. */
  private callers(member: Member): Call[] {
    // A private one runs only from its own file, which tells apart constructors that take as many arguments
    const reaches = (call: Call) => !member.modifiers.includes('private') || call.place.file === member.cls.file
    const { cls } = member
    // Java gives a call with more arguments than parameters to a varargs method only when no other one takes that many
    const taken = (count: number) => count > member.params.length && cls.members.some((m) => m.name === member.name && m.constructor_ === member.constructor_ && m.params.length === count)
    const fits = (call: Call) =>
      reaches(call) && (call.args.length === member.params.length || (member.params.at(-1)?.varargs === true && call.args.length >= member.params.length - 1 && !taken(call.args.length)))
    if (member.constructor_) {
      const same = (name: string, call: Call) => this.findClass(name, call.place.file) === cls
      const chained = (call: Call) => {
        const before = call.place.file.tokens[call.place.token - 1]?.text
        const at = this.classAt(call.place)
        const word = call.place.file.tokens[call.place.token].text
        return before !== '.' && (word === 'this' ? at === cls && this.memberAt(call.place) !== member : at?.supers.some((s) => same(s, call)))
      }
      return [...this.creations(cls.name).filter((c) => same(cls.name, c)), ...this.calls('this').filter(chained), ...this.calls('super').filter(chained)].filter(fits)
    }
    const alone = this.allClasses().filter((c) => c.members.some((m) => m.name === member.name && m.params.length === member.params.length)).length === 1
    return this.calls(member.name).filter((call) => {
      const { tokens } = call.place.file
      if (!fits(call) || call.place.token === member.at || tokens[call.place.token - 1]?.text === 'new') return false
      if (tokens[call.place.token - 1]?.text !== '.') return this.classAt(call.place) === cls
      const receiver = tokens[call.place.token - 2]
      return alone || receiver?.text === cls.name || (receiver?.kind === 'id' && this.typeOf(receiver.text, call.place) === cls.name)
    })
  }

  /**
   * Works out expressions at a place. When one depends on a parameter of the method it is in, there is a result for
   * each call that gives the parameter a value. The result is empty when nothing in the project makes such a call.
   */
  resolve(place: Place, ranges: Range[]): Resolved<(Named | undefined)[]>[] {
    const { file } = place
    let calls = 0
    const attempt = (member: Member | undefined, make: (env: Env) => (Named | 'parameter' | undefined)[], through: Call[]): Resolved<(Named | undefined)[]>[] => {
      const result = make(NO_ENV)
      if (!result.includes('parameter')) return [{ result: result as (Named | undefined)[], through }]
      if (!member || through.length >= MAX_DEPTH) return []
      return this.callers(member).flatMap((call) => {
        if (++calls > MAX_CALLS || through.some((c) => c.place.file === call.place.file && c.place.token === call.place.token)) return []
        const bind = (env: Env): Env => new Map(member.params.map((p, i) => [p.name, () => (call.args[i] ? this.evaluate(call.place.file, call.args[i], env) : UNKNOWN)]))
        return attempt(this.memberAt(call.place), (env) => make(bind(env)), [...through, call])
      })
    }
    return attempt(this.memberAt(place), (env) => ranges.map((r) => this.read(file, r, env)), [])
  }
}

function push<T>(map: Map<string, T[]>, key: string, value: T): void {
  const list = map.get(key)
  if (list) list.push(value)
  else map.set(key, [value])
}

export function readProject(sources: Iterable<readonly [path: string, text: string]>): Project {
  return new Project([...sources].map(([path, text]) => parseJava(path, text)))
}
