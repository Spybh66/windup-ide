// What the Java compiler's common errors mean, in plain words, with what to look at first.
// No browser or vscode imports, so Node tests can load it.

// The first pattern that matches wins. `$1` stands for the pattern's first group.
const HELP: Array<[RegExp, string]> = [
  [/^';' expected/, 'A statement ends with a semicolon. Look at the end of this line, and of the line above it.'],
  [/^'\)' (?:or '[^']*' )?expected|^'\)' or/, 'A round bracket was opened and not closed. Count the ( and ) on this line.'],
  [/^'\(' expected/, 'An opening round bracket is missing. if, while, for and every method call need one.'],
  [/^reached end of file while parsing/, 'The file ended inside a class or a method. A closing } is missing, often at the very end.'],
  [/^class, interface, enum, or record expected/, 'This code is outside the class. There is probably one } too many above it.'],
  [/^<identifier> expected/, 'Java expected a name here. A statement must be inside a method, and a parameter needs a type and a name.'],
  [/^illegal start of (?:expression|type)/, 'Java did not expect this here. Often a } is missing above, or a method was started inside another method.'],
  [/^not a statement/, 'This line does nothing on its own. A method call needs its brackets, as in stop(), and = is needed to store a value.'],
  [/^unclosed string literal/, 'The text was opened with " and not closed on the same line.'],
  [/^'else' without 'if'/, 'The if before this else has already ended. Check the { } and look for a stray ; after the if.'],
  [/^cannot find symbol[\s\S]*symbol:\s+class (\w+)/, 'Java does not know a class called $1. Check the spelling and the capitals, then whether an import for it is missing at the top of the file.'],
  [/^cannot find symbol[\s\S]*symbol:\s+method (\w+)/, 'There is no method $1 that takes these values. Check the spelling and the capitals, the values in the brackets, and that the method exists in that class.'],
  [/^cannot find symbol[\s\S]*symbol:\s+variable (\w+)/, 'Nothing here is called $1. Check the spelling and the capitals. A variable made inside { } cannot be used outside them.'],
  [/^cannot find symbol/, 'Java does not know this name. Check the spelling and the capitals, then the imports.'],
  [/^package ([\w.]+) does not exist/, 'There is no package $1 in the project or its libraries. Check the import for a typing mistake, and that the vendor library is installed.'],
  [/^incompatible types: possible lossy conversion from (\w+) to (\w+)/, 'A value of type $1 may not fit in type $2. Make the variable $1, or write ($2) in front to cut the value down.'],
  [/^missing return statement/, 'The method promises to give back a value, and one way through it ends without a return.'],
  [/^incompatible types: unexpected return value/, 'This method is void, so it cannot give back a value. Change void to the type you return.'],
  [/^incompatible types: (.+) cannot be converted to (.+)/, 'This value has type $1, and type $2 is needed here.'],
  [/^invalid method declaration; return type required/, 'A method needs a type before its name, void when it gives nothing back. A constructor must have exactly the name of its class.'],
  [/^variable (\w+) is already defined/, 'There is already a variable called $1. To change it, leave out the type: $1 = ...'],
  [/^variable (\w+) might not have been initialized/, '$1 has no value yet on some way to this line. Give it one where it is made.'],
  [/^variable (\w+) not initialized in the default constructor/, '$1 is final and never gets a value. Set it where it is made, or in the constructor.'],
  [/^cannot assign a value to final variable (\w+)/, '$1 is final, so its value is fixed. Remove final if it has to change.'],
  [/^local variables referenced from (?:a lambda expression|an inner class) must be final/, 'Code in a lambda runs later, so it can only use a local variable that never changes. Make it a field of the class, or copy it to a new variable first.'],
  [/^(?:constructor|method) (\S+) in (?:class|interface|record|enum) \S+ cannot be applied to given types/, '$1 was given the wrong number of values, or values of the wrong type. Compare "required" and "found" below.'],
  [/^no suitable (?:constructor|method) found for (\w+)/, 'No version of $1 takes these values. Check how many there are, their types and their order.'],
  [/^non-static (?:method|variable) (\S+) cannot be referenced from a static context/, '$1 belongs to an object, not to the class. Call it on an object, such as drive.stop() and not Drive.stop().'],
  [/^(\S+) is not abstract and does not override abstract method (\w+)/, '$1 promises, with implements or extends, to have a method $2, and it is missing or its parameters differ.'],
  [/^method does not override or implement a method from a supertype/, '@Override says this method replaces one from the parent class, and the parent has none with this name and these parameters. Check the spelling.'],
  [/^(\S+) has private access in (\S+)/, '$1 is private, so only code inside $2 can use it. Look for a public method that does the job.'],
  [/^class (\w+) is public, should be declared in a file named/, 'A public class must be in a file of the same name: $1.java, with the same capitals.'],
  [/^duplicate class/, 'Two files declare this class. Look for a copy, and check the package line at the top of each.'],
  [/^unreachable statement/, 'This line can never run. Something above it, such as a return or an endless loop, always ends first.'],
  [/^unreported exception (\S+); must be caught/, 'This call can fail with $1. Put it inside try { } catch, or add throws $1 to the method.'],
  [/^bad operand types for binary operator/, 'These two values cannot be combined this way. Compare text with .equals(), and use && and || only between true or false values.'],
  [/^(\w+) cannot be dereferenced/, 'A plain $1 value has no methods, so nothing can follow it with a dot.']
]

/** Plain words for a compiler error, or undefined for one without any. */
export function explainError(message: string): string | undefined {
  for (const [pattern, help] of HELP) {
    const match = pattern.exec(message)
    if (match) return help.replace(/\$([12])/g, (_, group: string) => match[Number(group)] ?? '')
  }
  return undefined
}
