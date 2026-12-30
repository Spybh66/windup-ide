# Write the arcade drive command

**Arcade drive** takes two numbers from the driver: how much to go forward, and how much to turn. Each is from
-1 to 1.

Add this method to `Drive.java`, after the `stop` method and before the last `}` of the class:

```java
/**
 * Drives with one number for forward and one for turning, each from -1 to 1. A positive turn is to the left.
 */
public Command arcade(DoubleSupplier forward, DoubleSupplier turn) {
  return this.run(
          c -> {
            while (true) {
              double left = forward.getAsDouble() - turn.getAsDouble();
              double right = forward.getAsDouble() + turn.getAsDouble();
              io.setVolts(left * 12.0, right * 12.0);
              c.yield();
            }
          })
      .whenCanceled(this::stop)
      .named("Arcade Drive");
}
```

`while (true) { ... }` is a **loop**. A `while` repeats its block for as long as the part in the round brackets
is true. `true` is always true, so this loop repeats until the command is canceled.

`c.yield()` is what makes that safe. It says "I am done for this loop of the robot, carry on from here next
time". The scheduler runs the rest of the robot and comes back to the line after `c.yield()` 0.02 seconds later.
A loop with no `c.yield()` in it would never give anything else a turn.

The intake command set its motors once and parked. This command asks the suppliers for new numbers on every
loop, because the sticks keep moving.

The arithmetic: turning left means the left side goes slower and the right side goes faster, so `turn` is taken
away from the left and added to the right. Multiplying by 12 changes a number from -1 to 1 into volts.
