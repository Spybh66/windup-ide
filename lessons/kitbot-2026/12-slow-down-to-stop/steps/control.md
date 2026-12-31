# Speed from the error

Replace the `ChassisVelocities fieldSpeeds = ...` line in `driveToPose` with these:

```java
// Proportional control: the speed is the error times a number, held under a top speed
double xSpeed = Math.clamp(xError * DRIVE_KP, -MAX_DRIVE_METERS_PER_SECOND, MAX_DRIVE_METERS_PER_SECOND);
double ySpeed = Math.clamp(yError * DRIVE_KP, -MAX_DRIVE_METERS_PER_SECOND, MAX_DRIVE_METERS_PER_SECOND);
double turnSpeed =
    Math.clamp(headingError * TURN_KP, -MAX_TURN_RADIANS_PER_SECOND, MAX_TURN_RADIANS_PER_SECOND);

ChassisVelocities fieldSpeeds = new ChassisVelocities(xSpeed, ySpeed, turnSpeed);
```

Change the comment above the method to: `Drives to a place on the field and turns to face the target's
direction, then stops.`

Each speed is its error times a kP. `Math.clamp(value, low, high)` keeps a value between two limits, so no speed
goes over its top speed in either direction.

If the robot goes past the target, the error turns negative, so the speed turns negative and the robot comes
back. The first version could not do that.

The three speeds are field speeds, and the line you already have turns them for the robot.

Select **Simulate**, then **Enable autonomous**. Wait for the launcher to finish, then select **Check**.

Look at `XMeters` again. The [line that logs it][x] shows the newest value at its end while a simulation runs.
The robot stops within a few centimeters of 1 meter.

```links
x: code src/main/java/first/robot/Robot.java Logger.recordOutput("Drive/XMeters", pose.getX());
```
