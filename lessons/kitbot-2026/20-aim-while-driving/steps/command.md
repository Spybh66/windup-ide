# Write the aiming command

This command is [`fieldRelativeDrive`][field] with one change: the turning speed comes from the program and not from a
stick. Open `DriveCommands.java` and add these four imports, each in its place in the list:

```java
import first.robot.FieldConstants;
```

```java
import org.littletonrobotics.junction.Logger;
```

```java
import org.wpilib.math.geometry.Rotation2d;
```

```java
import org.wpilib.math.geometry.Translation2d;
```

Then add this method at the end of the class, before the last `}`. You can start from a copy of
`fieldRelativeDrive` and change the turning.

```java
/** Drives with the left stick, measured from the field, while the robot turns by itself to face the goal. */
public static Command aimAtGoal(Drive drive, DoubleSupplier forward, DoubleSupplier left) {
  return drive
      .run(
          c -> {
            while (true) {
              double topSpeed = drive.getMaxLinearSpeedMetersPerSec() * Constants.DRIVE_SCALING;
              double forwardSpeed = MathUtil.applyDeadband(forward.getAsDouble(), STICK_DEADBAND) * topSpeed;
              double leftSpeed = MathUtil.applyDeadband(left.getAsDouble(), STICK_DEADBAND) * topSpeed;

              // The arrow from the robot to the goal, and the heading that points along it
              Pose2d pose = GlobalPoseEstimator.getInstance().getEstimatedPose();
              Translation2d toGoal = FieldConstants.GOAL.minus(pose.getTranslation());
              Rotation2d goalHeading = new Rotation2d(Math.atan2(toGoal.getY(), toGoal.getX()));

              // Proportional control turns the robot. The driver has no part in it.
              double headingError = goalHeading.minus(pose.getRotation()).getRadians();
              double turnSpeed =
                  Math.clamp(headingError * TURN_KP, -MAX_TURN_RADIANS_PER_SECOND, MAX_TURN_RADIANS_PER_SECOND);
              Logger.recordOutput("Aim/HeadingErrorDegrees", Math.toDegrees(headingError));

              ChassisVelocities fieldSpeeds = new ChassisVelocities(forwardSpeed, leftSpeed, turnSpeed);
              drive.runVelocity(fieldSpeeds.toRobotRelative(pose.getRotation()));
              c.yield();
            }
          })
      .whenCanceled(drive::stop)
      .named("Aim At Goal");
}
```

`pose.getTranslation()` is the place part of the pose. The goal `minus` that place is an arrow that starts at the
robot and ends at the goal. Keep that order. Robot minus goal points the other way, and the robot would turn its
back.

`Math.atan2(y, x)` gives the angle of an arrow. The y comes first.

`minus` on two headings gives the turn from one to the other, always the short way round. The turning is the
proportional control of [`driveToPose`][to-pose], with the same [`TURN_KP`][turn-kp].

```links
field: code src/main/java/first/robot/commands/DriveCommands.java public static Command fieldRelativeDrive(
to-pose: code src/main/java/first/robot/commands/DriveCommands.java public static Command driveToPose(
turn-kp: code src/main/java/first/robot/commands/DriveCommands.java double TURN_KP =
```
