# Hard to push

In a match, other robots push. A swerve robot with its wheels pointing forward rolls away when it is shoved from
behind.

There is a trick. Turn the four wheels so they point at the middle of the robot, like an **X** seen from above.
No two wheels can roll the same way, so whichever way the robot is pushed, some wheels have to skid sideways.
The robot holds its ground.

Push the robot below. Then select **Wheels in an X** and push it again, from any direction:

```visual x-stance
description: A robot from above that is pushed from behind. With its wheels straight it rolls away. With its wheels in an X it stays, from whichever direction it is pushed.
push: 0
```

The handed-out drive has [a method for it][method]: `drive.stopWithX()`. In this lesson you make it a command
and give it a button.

This lesson continues from the last one. If you skipped it, select **Start with this lesson's code** first.

Answer the question, then select **Check**.

```links
method: code src/main/java/frc/robot/subsystems/drive/Drive.java public void stopWithX()
```
