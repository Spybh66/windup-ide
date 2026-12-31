# Make it the default

In `RobotContainer.java`, change one word. The [default command][default] becomes:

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

```visual live-robot
description: The robot of your running program from above. Up is away from the driver. While the robot spins, the floor keeps moving down under it, so its path runs up the field.
```

The check passes when the heading has gone past 90 degrees and x has gone past 2.5 meters.

Look at it in AdvantageScope too, set up as in the last lesson. Open the **3D Field** tab with `EstimatedPose` from
the folder `RealOutputs`, then `Odometry`. Hold the same keys again. The robot turns round and round, and its path
still runs down the field.

Then open the **Swerve** tab with `Measured` from the folder `SwerveStates`. While the robot spins and drives, the
four wheels keep turning to new directions, and each does so at its own moment.

`joystickDrive` stays in the file. A later lesson uses it.

```links
default: code src/main/java/first/robot/RobotContainer.java drive.setDefaultCommand(
```
