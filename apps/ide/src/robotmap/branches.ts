// Which places in a file can never both run: the two sides of an if, the cases of a switch. A robot's real and
// simulated hardware are often built that way, on the same ports.
import type { JavaFile } from './java.ts'
import type { Place } from './project.ts'

interface Branch {
  group: number
  index: number
  start: number
  end: number
}

const cache = new WeakMap<JavaFile, Branch[]>()

function branchesOf(file: JavaFile): Branch[] {
  const known = cache.get(file)
  if (known) return known
  const { tokens, match } = file
  const branches: Branch[] = []
  const skip = (i: number) => (match[i] > i ? match[i] + 1 : i + 1)
  const closing = (i: number) => [')', ']', '}'].includes(tokens[i].text)
  // The position after the statement that starts at i
  const statementEnd = (i: number): number => {
    if (tokens[i]?.text === '{' && match[i] > i) return match[i] + 1
    if (tokens[i]?.text === 'if' && match[i + 1] > i) {
      const then = statementEnd(match[i + 1] + 1)
      return tokens[then]?.text === 'else' ? statementEnd(then + 1) : then
    }
    while (i < tokens.length && tokens[i].text !== ';' && !closing(i)) i = skip(i)
    return i + 1
  }
  tokens.forEach((t, group) => {
    if (t.text === 'if' && tokens[group + 1]?.text === '(' && match[group + 1] > 0) {
      const start = match[group + 1] + 1
      const end = statementEnd(start)
      branches.push({ group, index: 0, start, end })
      if (tokens[end]?.text === 'else') branches.push({ group, index: 1, start: end + 1, end: statementEnd(end + 1) })
      else if (leaves(start, end)) {
        let rest = end
        while (rest < tokens.length && !closing(rest)) rest = skip(rest)
        branches.push({ group, index: 1, start: end, end: rest })
      }
    } else if (t.text === 'switch' && tokens[group + 1]?.text === '(') {
      const open = match[group + 1] + 1
      if (tokens[open]?.text !== '{' || match[open] < 0) return
      let index = 0
      let start = open + 1
      for (let i = open + 1; i <= match[open]; i = skip(i)) {
        if (i !== match[open] && tokens[i].text !== 'case' && tokens[i].text !== 'default') continue
        branches.push({ group, index: index++, start, end: i })
        start = i
      }
    } else if (t.kind === 'op' && t.text === '?' && !['<', ','].includes(tokens[group - 1]?.text)) {
      let i = group + 1
      while (i < tokens.length && tokens[i].text !== ':' && tokens[i].text !== ';' && !closing(i)) i = skip(i)
      if (tokens[i]?.text !== ':') return
      let end = i + 1
      while (end < tokens.length && tokens[end].text !== ',' && tokens[end].text !== ';' && !closing(end)) end = skip(end)
      branches.push({ group, index: 0, start: group + 1, end: i }, { group, index: 1, start: i + 1, end })
    }
  })
  // Whether a block ends the method, so that what follows it is the other side
  function leaves(start: number, end: number): boolean {
    for (let i = tokens[start]?.text === '{' ? start + 1 : start; i < end; i = skip(i)) if (['return', 'throw', 'yield'].includes(tokens[i].text)) return true
    return false
  }
  cache.set(file, branches)
  return branches
}

/** Whether two chains of calls hold a pair of places of which only one can run. */
export function exclusive(a: Place[], b: Place[]): boolean {
  return a.some((x) =>
    b.some((y) => {
      if (x.file !== y.file) return false
      const at = (place: Place) => branchesOf(place.file).filter((r) => place.token >= r.start && place.token < r.end)
      const others = at(y)
      return at(x).some((r) => others.some((o) => o.group === r.group && o.index !== r.index))
    })
  )
}
