# Ask for a speed

This is the part that gets shorter. Change `runLauncher` and its comment to:

```java
/** Tells the launcher's motor to hold a speed. The motor works out the current by itself. */
private void runLauncher(double target) {
  launcher.runVelocity(RotationsPerSecond.of(target), PIDSlot.SLOT_0);
  Logger.recordOutput("Fuel/LauncherTarget", target);
}
```

The error, the guess and the correction are gone. The motor does that sum, with the gains in slot 0.

`launcherAtSpeed` still used the old inputs. Its first line becomes:

```java
double error = FuelConstants.LAUNCHER_ROTATIONS_PER_SECOND.get() - launcher.getVelocity().in(RotationsPerSecond);
```

Select **Check**. The project builds again.
