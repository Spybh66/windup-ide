# Volts from the error

The guess alone is never exactly right, because batteries and motors differ. So the program adds a correction
that depends on how far off the speed is. That difference, target minus measured, is the **error**.

In `Fuel.java`, add this method after `stop`:

```java
/** Works out the volts that bring the launcher to a speed and hold it there. Call it every loop. */
private void runLauncher(double target) {
  double error = target - launcherInputs.velocityRotationsPerSecond;

  // The first part is a good guess for this speed. The second part corrects what the guess gets wrong.
  double volts = target * FuelConstants.LAUNCHER_KV + error * FuelConstants.LAUNCHER_KP;
  launcher.setVolts(volts);
}
```

When the launcher stands still, the error is 70 and the correction is large. Near the target speed, the error is
near 0 and the guess does the work.

`driveToPose` has no guess, [only the correction][correction]. A robot that has arrived needs no power, but a
launcher at speed needs power to stay there.

The method must be called every loop, because the measured speed changes every loop. Nothing calls it yet.

Select **Check**.

```links
correction: code src/main/java/first/robot/commands/DriveCommands.java double xSpeed = Math.clamp(xError * DRIVE_KP, -MAX_DRIVE_METERS_PER_SECOND, MAX_DRIVE_METERS_PER_SECOND);
```
