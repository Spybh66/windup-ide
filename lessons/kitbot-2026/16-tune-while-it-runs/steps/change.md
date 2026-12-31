# Change it from the dashboard

Here is the payoff: a different launcher speed, with no build. Keep the simulation running, and do not select
**Simulate** again, which puts the number back to 70.

The number lives in **NetworkTables**, the shared list of named values that the robot and the laptop both see.
Its name is `/Tunables/Tuning/Launcher/RotationsPerSecond`.

The **Tuning** panel, beside the Driver Station, has a slider and a number box for each tunable number of the
running program. The command `WPILib: Tuning` opens it too. Find `RotationsPerSecond` in the group for the
launcher. The name may be cut short. Move its slider to 80, or type 80 in its box and press Enter. The robot uses
the number at once. Leave **Save to code** alone in this step.

The **Driver Station** panel lists the same numbers under the heading Tunable numbers, each with a box.

The Simulation GUI shows the same number in its NetworkTables window, under `Tunables`, `Tuning`, `Launcher`.
On a real robot, where there is no Driver Station panel like this one, that window or AdvantageScope is where a
team edits it.

1. Change the number to 80.
2. Click on this text, so the keys go to the robot.
3. Hold **P** for four seconds, then let go.
4. Select **Check**.

The launcher reaches about 80. The [line of the measured speed][speed] shows the newest value at its end, once for
each roller. Then select **Reset** in the Tuning panel, which goes back to the 70 in the code. Hold **P** again, and
watch the speed follow.

```links
speed: code src/main/java/first/robot/subsystems/fuel/RollerIO.java public double velocityRotationsPerSecond = 0.0;
```
