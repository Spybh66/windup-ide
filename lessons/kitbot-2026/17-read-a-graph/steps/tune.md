# Find a better kP

Try other values and measure each one. Change only kP, so that any difference comes from kP.

Keep the simulation running and open the **Tuning** panel, beside the Driver Station. It has a slider and a number
box for each tunable number. Type a number in the box for `KP`, under `Tuning/Launcher`, and press Enter. Then for
each try:

1. Wait until the launcher stands still, about four seconds.
2. Click on this text and hold **P** for three seconds. While the cursor is in a number box, the keys do not
   reach the robot.
3. Measure the spin up time on the graph.

Try 0.1, 0.2, 0.4 and 1.0, and then 20.

You will see the time drop at first, to under a second and a half, and then stop improving. Above 0.4 nothing is
gained, because the volts are at 12 the whole way up. With 20 the volts jump between about 4 and 12 all the time,
which heats and wears a real motor. The good kP is the smallest one that is quick.

Before you select **Check**, set a value from 0.2 to 1.0 and hold **P** for three seconds once more.

Two things spoil a measurement. Pressing **P** while the launcher still turns makes any kP look good. Selecting
**Simulate** again puts kP back to the number in the code.
