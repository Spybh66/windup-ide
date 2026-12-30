# Watch a value

When there is no crash, there is no stack trace. The evidence is in the **values** the robot logs.

Open `Robot.java` and leave the simulation running. At the end of the line with `Telemetry.log` you see the newest
value of `throttle`. It is still 0.6, and you are not touching anything.

Now play the computer. `teleopPeriodic` runs 50 times each second. Read it from top to bottom, once with the bumper
held and once with it released. Ask what each line does.
