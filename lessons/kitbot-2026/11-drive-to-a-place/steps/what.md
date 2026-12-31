# Time is a poor ruler

The autonomous routine drives at a set speed for one second. Where the robot ends up depends on things the code
cannot see: a weak battery, a heavy load of fuel, worn carpet.

The robot has a better ruler. The pose says where it is, in meters. A command can watch the pose and stop when
the robot has got where it should be.

In this lesson you will write the first version of a command that drives to a place on the field. It will be
simple on purpose, and it will have a fault that the next lesson fixes.

This lesson continues from the last one. If you skipped it, select **Start with this lesson's code** first.
