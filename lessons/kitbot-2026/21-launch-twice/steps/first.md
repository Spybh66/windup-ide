# The first launch

A routine is easier to build one part at a time. This part drives to a launching spot and launches.

In `RobotContainer.java`, add this import above the `org.wpilib` imports:

```java
import org.littletonrobotics.junction.Logger;
```

Then add this method at the end of the class, before the last `}`:

```java
/** Launches the fuel the robot starts with, picks up more, then comes back and launches again. */
private Command launchTwice() {
  return Command.noRequirements(
          c -> {
            Pose2d start = GlobalPoseEstimator.getInstance().getEstimatedPose();
            Pose2d launchSpot = start.transformBy(new Transform2d(1.0, 0.0, new Rotation2d()));

            Logger.recordOutput("Auto/Step", "First launch");
            c.awaitAny(DriveCommands.driveToPose(drive, launchSpot).withTimeout(Seconds.of(4.0)), fuel.spinUp());
            c.await(fuel.launch().withTimeout(Seconds.of(3.0)));
          })
      .named("Launch Twice");
}
```

`launchSpot` is 1 meter ahead of where the robot starts. `awaitAny` runs the drive and the spin up together, and
moves on when the first of them ends. Then the routine launches for 3 seconds.

The `Logger.recordOutput` line writes down which step the routine is on. When an autonomous goes wrong, that is
the first thing to look at.

Nothing uses this method yet. Select **Check**.
