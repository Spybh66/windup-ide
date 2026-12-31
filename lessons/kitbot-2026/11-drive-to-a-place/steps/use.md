# Give the routine a target

In `RobotContainer.java`, add two imports at the end of the list:

```java
import org.wpilib.math.geometry.Rotation2d;
import org.wpilib.math.geometry.Transform2d;
```

Then, in `getAutonomousCommand`, replace the first `c.await` statement, which is two lines long, with these
lines:

```java
// The target is worked out when autonomous starts, from where the robot is then
Pose2d start = GlobalPoseEstimator.getInstance().getEstimatedPose();
Pose2d target = start.transformBy(new Transform2d(1.0, 0.0, new Rotation2d()));

c.await(DriveCommands.driveToPose(drive, target));
```

Change the comment above the method too: `Drives one meter forward to the launching spot, then launches the fuel
the robot starts with.`

`start` is the pose at the moment autonomous begins.

A `Transform2d` is a move: so far forward, so far to the left, and so much of a turn. `new Rotation2d()` is a
turn of zero. `start.transformBy(...)` gives the pose you would reach by making that move from `start`. So
`target` is one meter in front of where the robot starts, facing the same way.

The `driveToPose` step needs no timeout, because it ends when the robot gets there.

Select **Simulate**, then **Enable autonomous**. Wait for the launcher to finish, then select **Check**.

Watch the x in the drawing while the robot drives:

```visual live-robot
description: The robot of your running program from above, with its place on the field, its heading, and the direction and speed of each wheel.
```

Then look at `XMeters`. In AdvantageScope, put it in a **Line Graph** tab: it is in the folder `RealOutputs`, then
`Drive`. The target was 1 meter. The line climbs steeply, goes straight through 1, and goes flat well past it.

The command cut the speed when the robot crossed the target, and a robot moving at 2 meters per second takes some
distance to stop. Going past the target is called **overshoot**. The check passes when it sees the robot past 1.2
meters, and moving at close to 2 meters per second. The old routine only reached about 1.3.
