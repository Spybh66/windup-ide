# Time is a poor ruler

The autonomous routine drives at half power for one second. Where the robot ends up depends on things the code
cannot see: a weak battery, a heavy load of fuel, worn carpet.

The robot has a better ruler. The drive's inputs say how far each side has rolled, in meters. A command can
watch that number and stop when it has gone far enough.

In this lesson you will write a command that drives a set distance.

This lesson continues from the last one. If you skipped it, select **Start with this lesson's code** first.
