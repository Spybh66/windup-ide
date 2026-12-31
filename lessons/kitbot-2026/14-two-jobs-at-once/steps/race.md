# A race: stop when the first one ends

The robot should spin up the launcher on the way, and stop spinning up when it gets there.

`c.awaitAny(a, b)` starts both commands and waits until one of them ends. Then it cancels the other. This is
called a **race**. `driveToPose` [ends by itself][ends] when the robot arrives. `spinUp` never does. So the
drive decides when the race is over.

In `RobotContainer.java`, find `getAutonomousCommand`. Replace the `c.await` line that drives to the target with
this one. Keep the [`launch` line][launch] under it.

```java
c.awaitAny(DriveCommands.driveToPose(drive, target), fuel.spinUp());
```

One detail: when the race ends, `spinUp` is canceled, and its `whenCanceled` [switches the rollers off][stop] for an
instant. `launch` switches them on again in the same moment. The launcher roller is heavy and hardly slows.

```visual command-timeline
description: The routine with the race in it. For about 1.2 seconds the robot drives while the launcher spins up. Then the launch command holds the fuel back for one second and feeds for four.
step: Race, 1.2, the robot drives and the launcher speeds up, both at the same time
step: Hold, 1, the drive has ended the race and launch holds the fuel back for its one second
step: Feed, 4, the feeder pushes fuel into the launcher
```

1. Select **Simulate**, then **Enable autonomous**.
2. Wait about eight seconds, without touching the keys.
3. Select **Check**.

The check passes when the launcher is already powered in the first second, and the robot launches after the
drive.

```links
ends: code src/main/java/first/robot/commands/DriveCommands.java if (atPosition && atHeading)
launch: code src/main/java/first/robot/RobotContainer.java c.await(fuel.launch().withTimeout(Seconds.of(5.0)));
stop: code src/main/java/first/robot/subsystems/fuel/Fuel.java private void stop()
```
