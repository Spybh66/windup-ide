# Make something to look at

A graph needs something to show, so run the launcher once.

1. Select **Simulate**, then **Enable teleop**.
2. Select **Use the keyboard as a gamepad**.
3. Click on this text and hold **P** for four seconds. Then let go.
4. Select **Check**.

```visual live-rollers
description: The rollers of the running program from the side, with the volts and the speed of the launcher and the feeder below them.
```

Watch the numbers under the drawing while you hold **P**. In the editor, the lines that log the [target][target]
and the [error][error] show their latest values too. All of them change faster than you can write them down.

The check reads your two outputs. The target goes to 70. The error starts near 70, because the launcher stands
still when you press the button, and it shrinks as the launcher speeds up.

Leave the simulation running. The next step draws what you just did.

```links
target: code src/main/java/first/robot/subsystems/fuel/Fuel.java Logger.recordOutput("Fuel/LauncherTarget", target);
error: code src/main/java/first/robot/subsystems/fuel/Fuel.java Logger.recordOutput("Fuel/LauncherError", error);
```
