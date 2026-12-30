# Make it the default

In `RobotContainer.java`, change one word. The default command becomes:

```java
drive.setDefaultCommand(
    DriveCommands.fieldRelativeDrive(
        drive, () -> -driver.getLeftY(), () -> -driver.getLeftX(), () -> -driver.getRightX()));
```

Now try the thing only a swerve robot can do:

1. Select **Simulate**, then **Enable teleop**.
2. Select **Use the keyboard as a gamepad**.
3. Click on this text. Hold the **left arrow**, and while it is held, hold **W** as well for two seconds.
4. Select **Check**.

The robot travels down the field while it spins. With the robot-relative command the same keys drove it in a
small circle.

The check passes when the heading has gone past 90 degrees and x has gone past 2.5 meters.

`joystickDrive` stays in the file. A later lesson uses it.
