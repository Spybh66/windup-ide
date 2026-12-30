# Do not trust one witness

Look at the end of the `Telemetry.log` lines in `Robot.java` while you hold **O**. `Intake/Throttle` is 0.6 and
`Launcher/Throttle` is 0. The log says that everything is right.

The log tells you what the program **wanted**. It does not tell you what happened. For that you need evidence from
farther along: the motor itself, or the port it is plugged into.

Open the **Robot Map** in the side bar, under the file list. It lists each device with the port the code gives it.
Compare it with the wiring list.
