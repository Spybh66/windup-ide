# Forward for the driver

With the command from two lessons ago, "forward" on the stick is the way the robot's front points. That is
called **robot-relative** driving.

A driver stands at one end of the field and does not move. What they want is **field-relative** driving:

- stick away from me: the robot goes away from me, down the field
- stick to my left: the robot goes to my left
- whichever way the robot happens to face

Then the robot can spin to aim, to dodge or to pick something up, and the driver never has to think about where
its front is.

The idea is simple. The sticks give speeds measured from the field. The drive wants speeds measured from the
robot. The difference between the two is the robot's heading, and the pose has it.

```visual field-relative
description: A robot from above that is turned to the left, and the driver below it. One arrow shows where the stick drives it robot-relative, the other field-relative.
heading: 90
```

Turn the robot in the drawing and push the stick each way. Only one of the two arrows keeps to what the driver means.

This lesson continues from the last one. If you skipped it, select **Start with this lesson's code** first.
