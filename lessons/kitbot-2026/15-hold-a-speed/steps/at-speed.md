# Is it fast enough yet?

The robot should feed fuel as soon as the launcher is ready, and not earlier. That takes a method that answers a
yes or no question. Its type is `boolean`, so it gives back `true` or `false`.

In `Fuel.java`, add this after `runLauncher`:

```java
/** True when the launcher is close enough to its speed to launch well. */
private boolean launcherAtSpeed() {
  double error = FuelConstants.LAUNCHER_ROTATIONS_PER_SECOND - launcherInputs.velocityRotationsPerSecond;
  return Math.abs(error) < FuelConstants.LAUNCHER_TOLERANCE_ROTATIONS_PER_SECOND;
}
```

`Math.abs` drops the minus sign, so too fast counts the same as too slow.

A measured speed is almost never exactly 70. That is why the method asks whether the error is smaller than the
tolerance, and not whether it is 0.

Select **Check**.
