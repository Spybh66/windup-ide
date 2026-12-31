# Two jobs for one driver

To launch fuel into the goal, the robot has to face the goal. A driver who is also steering around the field has
a hard time turning the robot to exactly the right angle, and keeping it there while it moves.

A swerve drive can turn separately from the way it travels. That means the job can be split in two. The driver
keeps the left stick and says where the robot goes. The program takes over the turning and keeps the front of
the robot pointed at the goal.

To do that, the program needs two things: where the goal is, and where the robot is. You give it both, and then
you write the command.

This lesson continues from the last one. If you skipped it, select **Start with this lesson's code** first.
