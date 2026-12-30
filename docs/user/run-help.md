# When the robot program crashes or runs slowly

## A crash

When a program stops with an error, the terminal ends with a note that says where it went wrong and what the error
means:

```text
The robot program crashed at src/main/java/first/robot/Robot.java:48
  NullPointerException in crash(). label is null: it holds no object when this line uses it. Check that it is
  given a value, with new or in the constructor, before this line runs.
```

The place is the first line of your own code in the stack trace, which is where to look first and not always where the
mistake is. The same note is at that line in the editor and in the Problems view, until you edit the file or start the
program again. An error that your code prints without stopping gets a note too.

Hold Ctrl (Cmd on a Mac) and select a path, or the `Robot.java:48` in a stack trace, to open that line. This also works for
compiler errors.

## A slow loop

The robot program has a fixed time for each loop, usually 20 ms. When it keeps taking longer, one note names the slowest
part and marks it in the editor. In a project with commands v2 that is a subsystem or a command. In others it is a method of
the robot class, such as `robotPeriodic()`.

Look there for `Thread.sleep`, long loops, and objects made every time. A browser is slower than a robot, so a loop that
is only just too long in the simulation can be fine on the robot.
