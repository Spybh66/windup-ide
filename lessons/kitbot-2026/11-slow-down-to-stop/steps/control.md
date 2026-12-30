# Write the proportional loop

In `Drive.java`, change `driveDistance` to read like this. The comment above it and the inside of the lambda are
what differ:

```java
/** Drives straight for a number of meters, slowing down as it gets close, then stops. */
public Command driveDistance(double meters) {
  return this.run(
          c -> {
            double target = getDistanceMeters() + meters;
            double error = target - getDistanceMeters();
            while (Math.abs(error) > DriveConstants.DISTANCE_TOLERANCE) {
              double volts = Math.clamp(error * DriveConstants.DISTANCE_KP, -6.0, 6.0);
              io.setVolts(volts, volts);
              c.yield();
              error = target - getDistanceMeters();
            }
            stop();
          })
      .whenCanceled(this::stop)
      .named("Drive Distance");
}
```

`error` is the target minus where the robot is. It is worked out once before the loop, and again at the end of
every pass, after the yield.

`Math.abs(error)` is the error with any minus sign removed. If the robot goes past the target the error is
negative, and it still counts as being off. The loop runs while the robot is more than the tolerance away, on
either side.

`Math.clamp(value, -6.0, 6.0)` keeps a value between two limits. Far from the target, `error * 6.0` could ask for
more than the robot should get, so it is held to 6 volts.

Past the target, the error is negative, so the voltage is negative and the robot backs up. The earlier loop could
not do that.

Select **Simulate**, then **Enable autonomous**. Wait for the launcher to finish, then select **Check**.

Look at `DistanceMeters` again. The robot stops close to 1 meter.
