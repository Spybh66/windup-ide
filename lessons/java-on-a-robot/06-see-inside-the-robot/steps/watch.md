# Watch it change

1. Select **Simulate**, then **Enable teleop**.
2. Select **Use the keyboard as a gamepad**.
3. Click on this text, then hold **J** for a second and let go.
4. Select **Check**.

The check reads the same value a dashboard would. It passes if `Intake/Running` was `true` at any moment since the
robot was enabled.

You can see the value yourself. The Simulation GUI has a NetworkTables window that lists every value the robot
reports. Yours is named `/Telemetry/Intake/Running`. It is `true` while you hold **J**.
