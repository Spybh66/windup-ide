# Run it as it is

Before you change anything on a robot, make sure it still works as it did. Then you know that any difference you
see later comes from your change. A tunable number starts at the value in the code, so the launcher should behave
the same.

1. Select **Simulate**, then **Enable teleop**.
2. Select **Use the keyboard as a gamepad**.
3. Click on this text, hold **P** for four seconds, then let go.
4. Select **Check**.

The check reads the number at `/Tunables/Tuning/Launcher/RotationsPerSecond`, which should be 70, and looks for
the launcher to reach its speed.
