# Drive through the table

Try it:

1. Select **Simulate**, then **Enable teleop**.
2. Select **Use the keyboard as a gamepad**.
3. Click on this text. Hold **W** for a second. The robot drives toward the goal.
4. Hold **S** for three seconds. It drives backward, far away from the goal.
5. Select **Check**.

To watch it, select **Show the file** while the simulation runs. The numbers after the `recordOutput` lines in `Robot.java`
change as you drive. The speed changes in jumps, one for each point, and falls to 0 when no point is near.

A launcher needs a speed for 3.2 meters too, and not only for 3.0 and 3.5. That is a job for the next lesson.
