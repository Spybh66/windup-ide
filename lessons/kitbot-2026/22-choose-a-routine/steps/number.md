# A number to choose with

The program needs a value that can be changed from the laptop while it runs. You know one from the tuning lesson:
`LoggedTunableNumber`. This time you use it as a dial that says 1, 2 or 3.

In `RobotContainer.java`, add this import above the `GlobalPoseEstimator` one:

```java
import frc.lib.util.LoggedTunableNumber;
```

Then add this under the [`driver` line][driver]:

```java
// Which autonomous routine to run. Change it on the dashboard before autonomous starts.
private final LoggedTunableNumber autoChoice = new LoggedTunableNumber("Auto/Choice", 1.0);
```

`"Auto/Choice"` is the name it has on the dashboard, and `1.0` is the value it starts with.

```links
driver: code src/main/java/first/robot/RobotContainer.java CommandGamepad driver =
```
