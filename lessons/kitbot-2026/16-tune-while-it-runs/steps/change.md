# Change it from the dashboard

Here is the payoff: a different launcher speed, with no build. Keep the simulation running, and do not select
**Simulate** again, which puts the number back to 70.

The number lives in **NetworkTables**, the shared list of named values that the robot and the laptop both see.
Its name is `/Tunables/Tuning/Launcher/RotationsPerSecond`. The **Driver Station** panel at the bottom of the window lists every tunable number of the running program,
under the heading Tunable numbers. Find `Launcher/RotationsPerSecond` there, type 80 in its box and press Enter.

The Simulation GUI shows the same number in its NetworkTables window, under `Tunables`, `Tuning`, `Launcher`.
On a real robot, where there is no Driver Station panel like this one, that window or AdvantageScope is where a
team edits it.

1. Change the number to 80.
2. Click on this text, so the keys go to the robot.
3. Hold **P** for four seconds, then let go.
4. Select **Check**.

The launcher reaches about 80. Then set the number back to 70, hold **P** again, and watch the speed follow.
