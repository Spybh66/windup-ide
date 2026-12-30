# A robot with no driver

Every FRC match starts with a short period where nobody touches a controller. The robots run on their own code.
This is **autonomous**, and points scored in it count for more.

Your robot already knows which part of the match it is in. `teleopPeriodic` runs while the drivers are in control.
`autonomousPeriodic` runs during autonomous. Until now it did nothing.

The simplest autonomous routine is built on time: do something for a while, then stop. You already have every
piece but one: a clock.

This lesson continues from the last one. `Robot.java` should still have the motor on port 0.
