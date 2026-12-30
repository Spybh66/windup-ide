# Where a driver's input comes from

So far the robot did the same thing every time. A real robot is driven by people, and they use **gamepads**.

A gamepad has two sticks. Each stick reports two numbers from `-1` to `1`:

- **X** is left and right
- **Y** is forward and back

Those numbers travel from the driver's laptop to the robot 50 times each second. The code asks for the newest
value each time it runs.

A stick value and a motor throttle are both a number from `-1` to `1`. That is not an accident: one can be handed
straight to the other.

You do not need a gamepad for this lesson. The simulator can use the keyboard: **W A S D** is the left stick.

This lesson continues from the last one. `Robot.java` should still have the motor on port 0.
