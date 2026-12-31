# Write the joystick drive command

Add this method to `DriveCommands.java`, after the `private DriveCommands() {}` line and before the last `}` of
the class:

```java
/**
 * Drives with the sticks, measured from the robot: forward is the way the robot's front points.
 *
 * @param forward -1 to 1, positive drives forward
 * @param left -1 to 1, positive slides to the left
 * @param turn -1 to 1, positive turns counterclockwise
 */
public static Command joystickDrive(Drive drive, DoubleSupplier forward, DoubleSupplier left, DoubleSupplier turn) {
  return drive
      .run(
          c -> {
            while (true) {
              // The fastest the driver may go: a share of what the drive can do
              double topSpeed = drive.getMaxLinearSpeedMetersPerSec() * Constants.DRIVE_SCALING;
              double topTurn = drive.getMaxAngularSpeedRadPerSec() * Constants.TURN_SCALING;

              // A stick gives -1 to 1. Multiplying by the top speed turns it into a speed.
              double forwardSpeed = forward.getAsDouble() * topSpeed;
              double leftSpeed = left.getAsDouble() * topSpeed;
              double turnSpeed = turn.getAsDouble() * topTurn;

              drive.runVelocity(new ChassisVelocities(forwardSpeed, leftSpeed, turnSpeed));
              c.yield();
            }
          })
      .whenCanceled(drive::stop)
      .named("Joystick Drive");
}
```

[`while (true) { ... }`][loop] is a loop that repeats until the command is canceled.

[`c.yield()`][yield] is what makes that safe. It says "I am done for this loop of the robot, carry on from here next
time". The scheduler runs the rest of the robot and comes back to the line after `c.yield()` 0.02 seconds later.
A loop with no `c.yield()` in it would never give anything else a turn.

Each pass of the loop [asks the three suppliers][ask] for new numbers, because the sticks keep moving. A stick gives a
number from -1 to 1, and multiplying by a top speed turns it into meters per second.

[`new ChassisVelocities(forwardSpeed, leftSpeed, turnSpeed)`][pack] packs the three speeds into one object, and
`drive.runVelocity(...)` hands it to the drive.

[`drive::stop`][stop] means "the `stop` method of the drive", the way `this::stop` meant the `stop` method of the fuel
mechanism.

```links
loop: code src/main/java/first/robot/commands/DriveCommands.java while (true) {
yield: code src/main/java/first/robot/commands/DriveCommands.java c.yield();
ask: code src/main/java/first/robot/commands/DriveCommands.java double forwardSpeed = forward.getAsDouble() * topSpeed; double leftSpeed = left.getAsDouble() * topSpeed; double turnSpeed = turn.getAsDouble() * topTurn;
pack: code src/main/java/first/robot/commands/DriveCommands.java drive.runVelocity(new ChassisVelocities(forwardSpeed, leftSpeed, turnSpeed));
stop: code src/main/java/first/robot/commands/DriveCommands.java .whenCanceled(drive::stop)
```
