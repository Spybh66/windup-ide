# Give it a button

In `RobotContainer.java`, add the binding in `configureBindings`, after the default command:

```java
// Holding this button locks the wheels in an X so the robot is hard to push
driver.faceRight().whileTrue(DriveCommands.stopWithX(drive));
```

`faceRight` is the right-hand button of the four on the right of a controller: B on an Xbox controller. On the
keyboard it is **K**.

Select **Check**. Then try it: **Simulate**, **Enable teleop**, **Use the keyboard as a gamepad**, and click on
this text. Drive with **W**, then hold **K**. The robot stops. While **K** is held, **W** does nothing.

The drawing shows the X. When you hold **K**, the four wheels turn to point at the middle of the robot.

```visual live-robot
description: The robot of your running program from above, with its heading and the direction and speed of each wheel. In the X stance the wheels point at the middle of the robot.
```

The **Swerve** tab in AdvantageScope from the logging lesson shows it too.
