# One button, two mechanisms

A driver who is launching does not want to be pushed off the spot. It helps to have one button that locks the
wheels in an X and launches.

A button starts one command. `Command.parallel(a, b)` makes one command out of two, which runs both at the same
time. This is allowed because the two use different mechanisms: one uses the drive, the other the fuel mechanism.
A parallel command needs a name, like every other command.

In `RobotContainer.java`, add this in `configureBindings`, after the X stance binding:

```java
// This button does two jobs at once: it locks the wheels and launches
driver
    .faceUp()
    .whileTrue(Command.parallel(DriveCommands.stopWithX(drive), fuel.launch()).named("Launch From X"));
```

`faceUp` is the top button of the four on the right: Y on an Xbox controller, and **I** on the keyboard.

1. Select **Simulate**, then **Enable teleop**.
2. Select **Use the keyboard as a gamepad**.
3. Click on this text. Hold **W** for a second, then let go.
4. Hold **I** for two seconds, then let go. The feeder turns forward only after the first second.
5. Select **Check**.

The drawings show both mechanisms of your running program. While you hold **I**, the wheels point at the middle of
the robot and the rollers turn.

```visual live-robot
description: The robot of your running program from above, with the direction and speed of each wheel. In the X stance the wheels point at the middle of the robot.
```

```visual live-rollers
description: The rollers of the KitBot from the side, turning as your program turns them. The volts and the speed of the launcher and of the feeder stand below.
```

To watch both mechanisms in AdvantageScope, open the **Swerve** tab for the wheels, and graph
`Fuel/Feeder/Volts` for the feeder.
