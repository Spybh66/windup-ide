# Write the field-relative command

Add this method to `DriveCommands.java`, after [`joystickDrive`][joystick]:

```java
/**
 * Drives with the sticks, measured from the field: forward is always away from the driver, whichever way
 * the robot is facing.
 */
public static Command fieldRelativeDrive(
    Drive drive, DoubleSupplier forward, DoubleSupplier left, DoubleSupplier turn) {
  return drive
      .run(
          c -> {
            while (true) {
              double topSpeed = drive.getMaxLinearSpeedMetersPerSec() * Constants.DRIVE_SCALING;
              double topTurn = drive.getMaxAngularSpeedRadPerSec() * Constants.TURN_SCALING;

              // A stick that is let go may still read a little off zero, so small values are ignored
              double forwardSpeed = MathUtil.applyDeadband(forward.getAsDouble(), STICK_DEADBAND) * topSpeed;
              double leftSpeed = MathUtil.applyDeadband(left.getAsDouble(), STICK_DEADBAND) * topSpeed;
              double turnSpeed = MathUtil.applyDeadband(turn.getAsDouble(), STICK_DEADBAND) * topTurn;

              // These speeds are measured from the field. The drive wants them measured from the robot,
              // so they are turned by the way the robot is facing.
              Pose2d pose = GlobalPoseEstimator.getInstance().getEstimatedPose();
              ChassisVelocities fieldSpeeds = new ChassisVelocities(forwardSpeed, leftSpeed, turnSpeed);

              drive.runVelocity(fieldSpeeds.toRobotRelative(pose.getRotation()));
              c.yield();
            }
          })
      .whenCanceled(drive::stop)
      .named("Field Relative Drive");
}
```

It starts like `joystickDrive`, with the [deadband][deadband] added to each stick.

The new part is the last three lines before the yield. [`fieldSpeeds`][field] holds the three speeds as the driver
means them: along the field, across the field, and turning.

[`fieldSpeeds.toRobotRelative(pose.getRotation())`][convert] does the conversion. It takes the robot's heading and
gives back a new `ChassisVelocities` with the same motion, measured from the robot. If the robot faces left and the
driver asks for "down the field", the result says "slide to your right".

The turn speed is not changed by the conversion. Spinning is the same whichever way you measure it.

```links
joystick: code src/main/java/first/robot/commands/DriveCommands.java public static Command joystickDrive(Drive drive,
deadband: code src/main/java/first/robot/commands/DriveCommands.java MathUtil.applyDeadband(forward.getAsDouble(), STICK_DEADBAND)
field: code src/main/java/first/robot/commands/DriveCommands.java ChassisVelocities fieldSpeeds = new ChassisVelocities(forwardSpeed, leftSpeed, turnSpeed);
convert: code src/main/java/first/robot/commands/DriveCommands.java drive.runVelocity(fieldSpeeds.toRobotRelative(pose.getRotation()));
```
