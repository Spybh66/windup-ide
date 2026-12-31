# The robot forgets

A value set on the dashboard lasts only until the robot program restarts. If it is worth keeping, put it into
the code as the [starting value][start], in `FuelConstants.java`. You can type it there. Or select **Save to
code** beside the number in the Tuning panel, which writes it into that line for you. Undo in that file takes it
back.

Tunable numbers work because of a setting in the team's code, [`RobotConfig.TUNING_MODE`][mode], which turns all
of them on. At a competition a team turns it off. Then nobody can change the robot by accident, and `get()`
gives the number in the code.

Leave 70 in the code for this lesson. Answer the question, then select **Check**.

```links
start: code src/main/java/first/robot/subsystems/fuel/FuelConstants.java new LoggedTunableNumber("Launcher/RotationsPerSecond", 70.0);
mode: code src/main/java/frc/robot/RobotConfig.java public static final boolean TUNING_MODE = true;
```
