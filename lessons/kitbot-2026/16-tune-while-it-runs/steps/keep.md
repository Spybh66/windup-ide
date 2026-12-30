# The robot forgets

A value typed on the dashboard lasts only until the robot program restarts. If it is worth keeping, type it into
the code as the starting value, in `FuelConstants.java`.

Tunable numbers work because of a setting in the team's code, `RobotConfig.TUNING_MODE`, which turns all of them
on. At a competition a team turns it off. Then nobody can change the robot by accident, and `get()` gives the
number in the code.

Leave 70 in the code for this lesson. There is nothing to check.
