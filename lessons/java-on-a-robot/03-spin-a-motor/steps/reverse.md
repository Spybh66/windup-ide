# Turn it the other way

The motor turns forward because `speed` is positive. A negative throttle turns it backward.

Change the value of `speed` to `-0.5`. Leave the rest of the code alone: `teleopPeriodic` already uses whatever
`speed` holds. This is why the number has a name.

A running program does not notice that its file changed. Select **Simulate** to build and start the new version,
then **Enable teleop** again, then **Check**.
