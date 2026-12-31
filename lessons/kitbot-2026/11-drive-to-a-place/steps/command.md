# Drive until the target is reached

Open `DriveCommands.java`. Add a constant under `STICK_DEADBAND`:

```java
public static final double MAX_DRIVE_METERS_PER_SECOND = 2.0;
```

Then add this method after `fieldRelativeDrive`:

```java
/** Drives down the field until the robot has passed the target, then stops. */
public static Command driveToPose(Drive drive, Pose2d target) {
  return drive
      .run(
          c -> {
            while (true) {
              Pose2d pose = GlobalPoseEstimator.getInstance().getEstimatedPose();

              // How far there is still to go, in meters along the field
              double xError = target.getX() - pose.getX();
              if (xError < 0.0) {
                break;
              }

              ChassisVelocities fieldSpeeds = new ChassisVelocities(MAX_DRIVE_METERS_PER_SECOND, 0.0, 0.0);
              drive.runVelocity(fieldSpeeds.toRobotRelative(pose.getRotation()));
              c.yield();
            }
            drive.stop();
          })
      .whenCanceled(drive::stop)
      .named("Drive To Pose");
}
```

The command is given a `Pose2d` named `target`: the place to drive to.

Each pass of the loop reads the pose and works out [`xError`][error], the distance still to go along the field.
The gap between where something should be and where it is has a name in robot programming: the **error**.

[`break`][break] leaves the loop at once. When the error has gone negative the robot has passed the target, so
the loop ends, `drive.stop()` runs, and the command is over. This command ends by itself. Your stick commands
only end when they are canceled.

Until then the robot drives at 2 meters per second along the field. The speeds are field speeds, so they go
through `toRobotRelative`, as in the last drive command you wrote.

This version only looks at x. It does not care about y or the heading yet.

```links
error: code src/main/java/first/robot/commands/DriveCommands.java double xError = target.getX() - pose.getX();
break: code src/main/java/first/robot/commands/DriveCommands.java break;
```
