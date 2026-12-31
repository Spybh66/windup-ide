# A name for a piece of work

The [`public Robot()` block][once] now holds a greeting and a battery check, one after the other. Every new thing the robot
should do at the start would make it longer and harder to read.

Programmers split code into small pieces and give each piece a name. A named block of code is called a **method**.

You have used methods from the start. [`robotPeriodic`][periodic] and [`teleopStart`][teleop] are methods that came with the project. You
filled them in, and the robot library runs them at the right moments.

In this lesson you will write methods of your own and decide yourself when they run.

This lesson continues from the last one. If you skipped it, select **Start with this lesson's code** first.

```links
once: code src/main/java/first/robot/Robot.java public Robot()
periodic: code src/main/java/first/robot/Robot.java public void robotPeriodic()
teleop: code src/main/java/first/robot/Robot.java public void teleopStart()
```
