// What the common Java exceptions mean, in plain words, with what to look at first.
// No browser or vscode imports, so Node tests can load it.

// What was null, as Java names it: "this.motor", "Robot.motor", the return value of "Optional.get()"
function nullName(what: string): string {
  if (/^"<local\d+>/.test(what)) return 'A local variable here'
  const quoted = /"([^"]*)"/.exec(what)?.[1] ?? what
  return what.startsWith('the return value of') ? `What ${quoted.replace(/^.*\.(?=[\w$]+\()/, '')} gave back` : quoted.replace(/^this\./, '')
}

const HELP: Array<[type: RegExp, message: RegExp, help: string | ((groups: string[]) => string)]> = [
  [/NullPointerException$/, /because (.+) is null/, ([what]) => `${nullName(what)} is null: it holds no object when this line uses it. Check that it is given a value, with new or in the constructor, before this line runs.`],
  [/NullPointerException$/, /^/, 'Something on this line is null: it holds no object. Check that every variable here is given a value before this line runs.'],
  [/IndexOutOfBoundsException$/, /Index (-?\d+) out of bounds for length (\d+)/, ([index, length]) => (length === '0' ? `The list or array is empty, and the code asked for number ${index}.` : `The list or array has ${length} item${length === '1' ? '' : 's'}, numbered from 0 to ${Number(length) - 1}, and the code asked for number ${index}.`)],
  [/ArithmeticException$/, /by zero/, 'A whole number was divided by zero. Check the value below the line of the division first.'],
  [/ClassCastException$/, /class (\S+) cannot be cast to class (\S+)/, ([from, to]) => `This object is a ${shortName(from)}, and the code treats it as a ${shortName(to)}.`],
  [/NumberFormatException$/, /For input string: "(.*?)"/, ([text]) => `The text "${text}" is not a number, so it cannot be read as one.`],
  [/NoSuchElementException$/, /No value present/, 'The Optional is empty, so get() has nothing to give. Ask isPresent() first, or use orElse() with a value to fall back on.'],
  [/NoSuchElementException$/, /^/, 'The code asked for one more item than there is.'],
  [/ConcurrentModificationException$/, /^/, 'A list was changed while a loop was going through it. Collect the changes, and make them after the loop.'],
  [/StackOverflowError$/, /^/, 'A method keeps calling itself, straight or through another method, and never stops.'],
  [/OutOfMemoryError$/, /^/, 'The program ran out of memory. Look for a list that keeps growing, or objects made in every loop.'],
  [/AllocationException$/, /^(.+) (\d+) previously allocated/m, ([kind, port]) => `Two objects in the code use ${kind} port ${port}. A port can be made once, so keep one object and share it.`],
  [/(?:NoClassDefFoundError|ClassNotFoundException)$/, /^/, 'A class is missing while the program runs. Check that the vendor library it belongs to is installed.'],
  [/UnsatisfiedLinkError$/, /^/, 'This library needs code that only runs on a real robot or a desktop computer. Use the simulated class of your hardware layer here.'],
  [/UnsupportedOperationException$/, /^/, 'This object does not allow that. A list from List.of() cannot be changed: make a new ArrayList<>() for one that can.']
]

const shortName = (name: string) => name.replace(/^.*[.$]/, '')

/** Plain words for an exception, or undefined for one without any. */
export function explainException(type: string, message: string): string | undefined {
  for (const [types, pattern, help] of HELP) {
    const match = types.test(type) ? pattern.exec(message) : null
    if (match) return typeof help === 'string' ? help : help(match.slice(1))
  }
  return undefined
}
