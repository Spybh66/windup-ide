# Back, and launch again

Fuel in the hopper scores nothing until it is launched, so the robot drives back to the launching spot.

Add these lines at the end of the block in `launchTwice`, after the pick up:

```java
Logger.recordOutput("Auto/Step", "Second launch");
c.awaitAny(DriveCommands.driveToPose(drive, launchSpot).withTimeout(Seconds.of(4.0)), fuel.spinUp());
c.await(fuel.launch().withTimeout(Seconds.of(3.0)));

Logger.recordOutput("Auto/Step", "Done");
```

Then choose this routine. In [`getAutonomousCommand`][auto], change the `return` line to:

```java
return launchTwice();
```

Try it:

1. Select **Simulate**, so the robot and the hopper sensor start fresh.
2. Select **Enable autonomous**, and keep your hands off the keys.
3. Wait about twelve seconds, then select **Check**.

Watch the **3D Field** tab of AdvantageScope while it runs. The robot launches at the first spot, starts to the
fuel after about 4 seconds, comes back to launch again, and is done after about 10 seconds.

If the check fails, look at `Auto/Step`. Selecting **Check** before it says `Done` is too early. If the pick up
ends at once, the hopper sensor is still low from earlier, so select **Simulate** again.

```links
auto: code src/main/java/first/robot/RobotContainer.java public Command getAutonomousCommand() {
```
