# Where is the robot?

The drive sends volts to two sides, and the log shows those two numbers. That does not tell you where the robot
is.

A real robot works it out from its sensors. Each side of the drive reports how far it has rolled, and a sensor
called a gyro reports which way the robot faces. From those three numbers the program can keep track of the
robot's place on the field. Doing that is called **odometry**.

In this lesson the drive logs where it thinks it is, and you look at it on a picture of the field.

This lesson continues from the last one. If you skipped it, select **Start with this lesson's code** first.
