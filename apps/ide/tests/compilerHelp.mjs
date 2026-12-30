// The plain words shown beside the Java compiler's common errors.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { explainError } from '../src/frc/compilerHelp.ts'

test('common errors are explained with the names they are about', () => {
  // As javac words them, on more than one line where it does
  const cases = [
    ["';' expected", /ends with a semicolon/],
    ["')' or ',' expected", /round bracket/],
    ['reached end of file while parsing', /closing }/],
    ['cannot find symbol\n  symbol:   variable leftMotr\n  location: class Robot', /called leftMotr/],
    ['cannot find symbol\n  symbol:   method setSped(double)\n  location: variable motor of type Spark', /no method setSped/],
    ['cannot find symbol\n  symbol:   class Spark\n  location: class Robot', /class called Spark.*import/],
    ['package org.wpilib.motr does not exist', /package org\.wpilib\.motr/],
    ['incompatible types: possible lossy conversion from double to int', /type double may not fit in type int/],
    ['incompatible types: String cannot be converted to int', /type String, and type int is needed/],
    ['missing return statement', /without a return/],
    ['variable speed is already defined in method robotPeriodic()', /leave out the type: speed =/],
    ['cannot assign a value to final variable MAX_SPEED', /MAX_SPEED is final/],
    ['local variables referenced from a lambda expression must be final or effectively final', /lambda runs later/],
    ['method set in class Motor cannot be applied to given types;\n  required: double\n  found:    no arguments', /set was given the wrong number/],
    ['non-static method stop() cannot be referenced from a static context', /stop\(\) belongs to an object/],
    ['first.robot.ArmSim is not abstract and does not override abstract method setVolts(double) in ArmIO', /to have a method setVolts/],
    ['class Arm is public, should be declared in a file named Arm.java', /Arm\.java/],
    ['int cannot be dereferenced', /A plain int value/]
  ]
  for (const [message, expected] of cases) assert.match(explainError(message) ?? 'no help', expected, message)
})

test('an error without help says nothing', () => {
  assert.equal(explainError('error: some new message of a later compiler'), undefined)
  // A message is matched from its start, so quoted code cannot pick the help
  assert.equal(explainError("unexpected text: ';' expected"), undefined)
})
