# Watch the error

A command that works while the robot stands still can fall behind while it moves. Drivers need to know that
before a match.

Start the simulation, enable teleop and use the keyboard as before. Hold **U**, and while you hold it, hold
**A** or **D** as well, so the robot slides past the goal while it aims.

Watch the robot on the **3D Field** tab of AdvantageScope. Put `RealOutputs/Aim/HeadingErrorDegrees` on a line
graph tab, which draws a value against time. If the list has a folder named `AdvantageKit`, look inside it.
The [line that logs the error][error] in `DriveCommands.java` shows the latest value too.

Standing still, the error goes to 0. While the robot slides, it stays at about 5 to 10 degrees.

The reason is that sliding keeps moving the goal around the robot. Proportional control only turns when there is
an error, so it is always a little behind a target that moves. Good teams add the turning speed they know they
will need, worked out ahead of time, the same kind of guess as kV.

Answer the question below, then select **Check**.

```links
error: code src/main/java/first/robot/commands/DriveCommands.java Logger.recordOutput("Aim/HeadingErrorDegrees"
```
