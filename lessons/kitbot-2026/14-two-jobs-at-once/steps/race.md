# A race: stop when the first one ends

The robot should spin up the launcher on the way, and stop spinning up when it gets there.

`c.awaitAny(a, b)` starts both commands and waits until one of them ends. Then it cancels the other. This is
called a **race**. `driveToPose` ends by itself when the robot arrives. `spinUp` never does. So the drive decides
when the race is over.

In `RobotContainer.java`, find `getAutonomousCommand`. Replace the `c.await` line that drives to the target with
this one. Keep the `launch` line under it.

```java
c.awaitAny(DriveCommands.driveToPose(drive, target), fuel.spinUp());
```

One detail: when the race ends, `spinUp` is canceled, and its `whenCanceled` switches the rollers off for an
instant. `launch` switches them on again in the same moment. The launcher roller is heavy and hardly slows.

1. Select **Simulate**, then **Enable autonomous**.
2. Wait about eight seconds, without touching the keys.
3. Select **Check**.

The check passes when the launcher is already powered in the first second, and the robot launches after the
drive.
