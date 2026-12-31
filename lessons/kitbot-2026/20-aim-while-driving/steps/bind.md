# Drive sideways, face the goal

A command does nothing until a control runs it. Aiming is something the driver wants only some of the time, so it
goes on a button that is held.

In `RobotContainer.java`, inside `configureBindings`, add this after the [default command of the drive][default]:

```java
// Holding this button turns the robot to face the goal. The left stick still moves it.
driver
    .faceLeft()
    .whileTrue(DriveCommands.aimAtGoal(drive, () -> -driver.getLeftY(), () -> -driver.getLeftX()));
```

`faceLeft` is the X button on an Xbox controller and the **U** key on the keyboard.

Try it:

1. Select **Simulate**, so the robot starts in the middle of the field. Then select **Enable teleop**.
2. Select **Use the keyboard as a gamepad**.
3. Click on this text. Hold **A** for a full second, then let go.
4. Hold **U** for two seconds.
5. Select **Check**.

```visual live-robot
description: The robot of the running program from above, with its heading. An arrow at each wheel shows where it drives and how fast.
```

The robot slides left to about y 2. Then it turns about 30 degrees clockwise to face the goal, so the heading and
the error are negative numbers.

If the check fails, hold **A** longer, because a short slide makes only a small angle. Make sure you pressed
**A** and not **D**: sliding right gives angles with the other sign.

```links
default: code src/main/java/first/robot/RobotContainer.java drive.setDefaultCommand(
```
