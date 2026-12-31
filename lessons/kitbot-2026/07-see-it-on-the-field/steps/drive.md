# Watch the numbers change

Drive, and let the checks read your three outputs:

1. Select **Simulate**, then **Enable teleop**.
2. Select **Use the keyboard as a gamepad**.
3. Click on this text. Hold **W** for a second, then **A** for a second, then the **left arrow** for a second.
4. Select **Check**.

Driving forward raises x. Sliding to the left raises y. Turning counterclockwise raises the heading.

To watch the numbers yourself, look at the lines you wrote in `Robot.java`: [x][x], [y][y] and the [heading][heading].
While the simulation runs, each line that logs a value shows the newest one at its end.

```links
x: code src/main/java/first/robot/Robot.java Logger.recordOutput("Drive/XMeters", pose.getX());
y: code src/main/java/first/robot/Robot.java Logger.recordOutput("Drive/YMeters", pose.getY());
heading: code src/main/java/first/robot/Robot.java Logger.recordOutput("Drive/HeadingDegrees", pose.getRotation().getDegrees());
```
