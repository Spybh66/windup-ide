# Time is a poor ruler

Your autonomous runs the intake "for two seconds". That works for an intake. It works badly for driving.

How far does a robot go in two seconds? It depends on the battery, the carpet, the weight of the robot, and
whether another robot is in the way. The same code gives a different distance every match.

What you want to say is not "drive for two seconds" but "drive **until you are two meters further on**". For that
the code has to ask where the robot is, on every loop, and decide from the answer.

Acting on a measurement instead of a guess is called **feedback**. Almost everything a good FRC robot does is
built on it.

This lesson continues from the last one. The project should still have `FieldSim.java`.
