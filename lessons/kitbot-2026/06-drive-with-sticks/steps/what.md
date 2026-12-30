# Three numbers move the robot

The swerve drive is in your project, built and waiting. It does nothing, because no command tells it to.

The drive takes its orders as three speeds:

- **forward**: how fast to go the way the robot's front points, in meters per second. Negative is backward.
- **left**: how fast to slide to the robot's left, in meters per second. Negative is to the right.
- **turn**: how fast to spin, in radians per second. Positive is counterclockwise, seen from above.

A radian is a measure of angle. A full turn is about 6.28 radians, so 3.14 radians per second is half a turn
each second.

The robot library has a class that holds the three together: `ChassisVelocities`. The **chassis** is the frame
of the robot. Hand one to the drive, and the drive works out what each of the four wheels must do.

In this lesson you will write the command that turns the driver's sticks into those three numbers.

This lesson continues from the last one. If you skipped it, select **Start with this lesson's code** first.
