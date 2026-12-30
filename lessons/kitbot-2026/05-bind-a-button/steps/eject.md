# Write and bind your own command

Sometimes fuel gets stuck, or the robot picks up one too many. The driver needs a way to push it back out. That
is the intake run backward.

In `Fuel.java`, add a second command after `intake`. It is the same shape, with a minus sign in front of each
voltage and a name of its own:

```java
/** Pushes fuel back out the way it came in. */
public Command eject() {
  return this.run(
          c -> {
            launcher.setVolts(-FuelConstants.INTAKE_LAUNCHER_VOLTS);
            feeder.setVolts(-FuelConstants.INTAKE_FEEDER_VOLTS);
            c.park();
          })
      .whenCanceled(this::stop)
      .named("Eject");
}
```

Then bind it in `RobotContainer.java`, under the intake binding:

```java
driver.faceDown().whileTrue(fuel.eject());
```

`faceDown` is the bottom button of the four on the right of a controller: A on an Xbox controller. On the
keyboard it is **J**.

Select **Simulate**, **Enable teleop** and **Use the keyboard as a gamepad** again. Click on this text, hold **J**
for a second, let go, then select **Check**.

Both commands use the fuel mechanism, so only one can run at a time. Holding both buttons runs the one pressed
last.
