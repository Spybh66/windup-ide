# Live values and tuning

## Values beside the code

While a simulation runs, each line that logs a value shows the newest one at its end:

```java
Logger.recordOutput("Drive/XMeters", pose.getX());    1.482
```

This works for `Logger.recordOutput`, `@AutoLogOutput` with a key, the fields of an `@AutoLog` class, and WPILib's
`Telemetry.log`. When a line logs more than one value, as a class used for two motors does, each has its name in front:
`Feeder 0 | Launcher 6.200`. Hold the pointer over the line for the full names.

When a line logs a value of an `enum`, such as the state of a mechanism, the enum shows it too: the current value is
marked in its list, with how long the robot has been in it. Open the enum beside the Driver Station and watch the
states change.

Some structures, such as swerve module states, have no text and show nothing. Turn the values off with the setting
`wpilib.liveValues`.

## Tuning

The Tuning panel, beside the Driver Station, has a slider and a number box for each tunable number of the running
program: those made with `Tunables.addDouble` and its relatives, or with a class built on it such as
`LoggedTunableNumber`. In the KitBot project that is each gain of the drive, as long as `TUNING_MODE` in `RobotConfig` is on.

1. Start the simulation and open the Tuning panel. The command `WPILib: Tuning` opens it too.
2. Move a slider, or type a number and press Enter. The robot uses it at once.
3. Select Save to code to write the number into the constant it came from. The file's name beside the button opens
   that line. Undo in that file takes it back.

Reset goes back to the number in the code. A number that is not saved is gone at the next start, but it can still be
saved after the program stops.

Some numbers cannot be saved, and the panel says why when you change one: the code works it out from others, leaves it
out, or has the same number in more than one place that fits. Change those in the code yourself.
