# One setting decides

Which sensor class the robot uses is decided by [a line in the middle of `Robot.java`][line]. A program with ten sensors
and motors would have ten such lines, in ten places. Moving from the simulator to the real robot would mean finding
and editing each one.

It is better to have a single setting, in `Constants`, and to let the code look at the setting and pick the right
class.

Picking one of several choices by the value of something is the job of `switch`.

This lesson continues from the last one. If you skipped it, select **Start with this lesson's code** first.

```links
line: code src/main/java/first/robot/Robot.java new RealDistanceSensor()
```
