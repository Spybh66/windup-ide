# Write and bind your own command

Sometimes fuel gets stuck, or the robot picks up one too many. The driver needs a way to push it back out. That
is the intake run backward.

```visual fuel-path
description: The fuel mechanism from the side while it ejects. Every roller turns the opposite way from the intake, and fuel goes back out to the floor.
show: eject
```

In `Fuel.java`, add a second command after [`intake`][intake]. It is the same shape, with a minus sign in front of
each voltage and a name of its own:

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

Then bind it in `RobotContainer.java`, under the [intake binding][binding]:

```java
driver.faceDown().whileTrue(fuel.eject());
```

`faceDown` is the bottom button of the four on the right of a controller: A on an Xbox controller. On the
keyboard it is **J**.

Select **Simulate**, **Enable teleop** and **Use the keyboard as a gamepad** again. Click on this text, hold **J**
for a second, let go, then select **Check**.

```visual live-rollers
description: The fuel mechanism of your running program from the side. While J is held, the launcher motor gets a negative voltage and the feeder a positive one.
```

Both commands use the fuel mechanism, so only one can run at a time. Holding both buttons runs the one pressed
last.

To see every button and its command in one place, open the **Robot Map** section of the Explorer and look under
**Controls**.

```links
intake: code src/main/java/first/robot/subsystems/fuel/Fuel.java public Command intake()
binding: code src/main/java/first/robot/RobotContainer.java driver.leftBumper().whileTrue(fuel.intake());
```
