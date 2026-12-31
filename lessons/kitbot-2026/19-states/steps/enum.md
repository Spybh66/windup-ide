# Name the states

A state could be stored as text, but one spelling mistake would make a sixth state that nothing expects.

An `enum` is a type with a fixed list of values, so the compiler rejects any other. You met one in the `switch`
lesson, and [`Constants.Mode`][mode] is one.

In `Fuel.java`, add this at the top of the class, above the `launcher` variable:

```java
/** What the mechanism is doing. It is always in exactly one of these states. */
public enum State {
  IDLE,
  INTAKING,
  READY,
  LAUNCHING,
  EJECTING
}
```

Under the `hopperInputs` line, add a variable that holds the current state:

```java
private State state = State.IDLE;
```

And at the end of `periodic`, log it every loop:

```java
Logger.recordOutput("Fuel/State", state);
```

Keep the five names in this order. Select **Check**.

```links
mode: code src/main/java/first/robot/Constants.java public enum Mode {
```
