# Drive until the distance is reached

Add this method at the end of `Drive.java`, after `arcade`:

```java
/** Drives straight for a number of meters, then stops. */
public Command driveDistance(double meters) {
  return this.run(
          c -> {
            double target = getDistanceMeters() + meters;
            while (getDistanceMeters() < target) {
              io.setVolts(6.0, 6.0);
              c.yield();
            }
            stop();
          })
      .whenCanceled(this::stop)
      .named("Drive Distance");
}
```

The first line of the block works out where to stop: the distance so far plus the distance asked for. It runs
once, when the command starts.

The `while` has a real question this time. `getDistanceMeters() < target` is true while the robot is short of the
target. Each time round, the loop sends 6 volts to both sides and yields until the next loop of the robot.

When the question turns false, the loop is over and the code goes on to the line after it. `stop()` cuts the
power, the block ends, and so does the command.

This command ends by itself. The intake and arcade commands only end when they are canceled.
