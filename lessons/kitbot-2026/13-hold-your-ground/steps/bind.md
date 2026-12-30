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

To see the X, open the **Swerve** tab in AdvantageScope from the logging lesson. The four wheel arrows turn to
point across the corners.
