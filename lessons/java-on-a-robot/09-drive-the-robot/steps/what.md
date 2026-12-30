# Two wheels, one stick each way

So far the robot has one motor, the intake. It cannot go anywhere. A robot moves with a **drivetrain**, and the
simplest one has a motor on the left side and a motor on the right.

Two motors are enough to do everything:

- both forward: the robot drives forward
- both backward: it backs up
- left forward and right backward: it spins to the right, like a tank

A driver does not want to think about left and right motors. They want one stick for **forward** and one for
**turn**. Turning those two wishes into two motor powers takes one addition and one subtraction. This way of
driving is called **arcade drive**, and it is what most FRC drivers use.

This lesson continues from the last one. `Robot.java` should still have the gamepad.
