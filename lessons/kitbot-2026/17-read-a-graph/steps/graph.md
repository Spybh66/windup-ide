# Draw a line graph

A **line graph** shows time from left to right and a value from bottom to top. An **axis** is the scale that the
values are measured against.

Use AdvantageScope, connected to the simulator as in the logging lesson. Add a **Line Graph** tab. Below or
beside the graph are lists for the left axis and for the right axis.

Drag these two fields onto the left axis, so that they share one scale:

- `AdvantageKit/Fuel/Launcher/VelocityRotationsPerSecond`, the measured speed
- `AdvantageKit/RealOutputs/Fuel/LauncherTarget`, the setpoint

Drag `AdvantageKit/Fuel/Feeder/Volts` onto the right axis. Volts and rotations per second are different things,
so they get different scales.

Look at the launch:

- The target jumps straight to 70, like a step.
- The speed climbs after it in a curve.
- The feeder sits at -6, then jumps to 9 when the speed is close to the target.

Scroll to zoom in on a shorter stretch of time, and drag the graph to move along it. If the launch has moved out
of view, click on this text and hold **P** again.

There is nothing to check on this step.
