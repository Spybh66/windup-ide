# Why robots report what they do

When a robot misbehaves at a match, nobody can stop it and look inside. The drive team has two minutes, and the
programmer is in the stands.

So robot code **reports what it is doing** while it runs. Every value it reports is called **telemetry**. Teams
watch it live on a dashboard and save it to a log file, then replay the match afterwards to find what went wrong.

`System.out.println` also reports, but only as text scrolling past. Telemetry is better for values that change:

- each value has a **name**, so a dashboard can find it
- each value has a **type** (a number, a true or false), so a dashboard can draw it as a graph or a light
- every change is recorded with the **time** it happened

WPILib's tool for this is `Telemetry.log`.

This lesson continues from the last one. `Robot.java` should still run the motor while a button is held.
