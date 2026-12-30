# Who is not getting a turn?

One part of the robot failing is one kind of bug. **Everything** failing at the same moment is another. It usually
means that the program is stuck on one line and never gets to the rest.

A robot program is a loop. 50 times each second it gets fresh values from the controller, and then runs
`teleopPeriodic`. It cannot start the next round until `teleopPeriodic` is finished.

Find the line in `teleopPeriodic` that can keep it from finishing.
