# Where is the robot?

Your code sets the power of two drive motors. The simulation shows those two numbers and nothing more. It cannot
show the robot moving, because nothing works out **where the robot is**.

On a real robot the carpet does that work: wheels push, the robot rolls. In a simulation somebody has to write
the arithmetic. From the power on each side, how far did the robot go in this loop, and how much did it turn?

That arithmetic does not belong in `Robot.java`. It is a separate job, so it goes in a separate **class**, in a
file of its own. You have used classes other people wrote since lesson 3: `PWMSparkMax`, `Gamepad`, `Timer`. In
this lesson the project gets a class that lives in your own project, and you can read every line of it.

This lesson continues from the last one. `Robot.java` should still have the `left` and `right` motors.
