# Code that chooses

Every program so far ran the same statements in the same order. Most robot code has to **decide**: run the intake
only while a button is held, stop the arm when it reaches the top, shoot only when the target is in view.

Java decides with `if`:

```java
if (something is true) {
  // do this
} else {
  // otherwise do this
}
```

The part in the round brackets is a question with two possible answers, true or false. Java has a type for exactly
that: `boolean`.

This lesson continues from the last one. `Robot.java` should still have the motor and the gamepad.
