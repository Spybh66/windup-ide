# Log what you asked for

A measured speed on its own does not say much. To judge it, you need to see the speed you asked for next to it.
The speed you ask for is called the **setpoint**, and here it is `target`.

The measured speed is an input, so it is in the log already. The target and the error are worked out in your
code, so your code has to log them.

In `Fuel.java`, add these two lines at the end of [`runLauncher`][run], just before the `}` that closes the method:

```java
Logger.recordOutput("Fuel/LauncherTarget", target);
Logger.recordOutput("Fuel/LauncherError", error);
```

And add this line at the end of [`stop`][stop]:

```java
Logger.recordOutput("Fuel/LauncherTarget", 0.0);
```

The last line matters because a logged value keeps its last number until a new one arrives. Without it, the log
says the target is still 70 long after you let go of the button.

Select **Check**.

```links
run: code src/main/java/first/robot/subsystems/fuel/Fuel.java private void runLauncher(double target) {
stop: code src/main/java/first/robot/subsystems/fuel/Fuel.java private void stop() {
```
