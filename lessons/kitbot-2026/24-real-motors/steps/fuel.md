# Use it on a real robot

Open `FuelConstants.java`. Replace the comment and the `case REAL` line in `get` with these lines:

```java
// The launcher motor is mounted facing the other way, so it is inverted
case REAL ->
    new Fuel(
        new RollerIOTalonFX(Ports.LAUNCHER, true, 1.0),
        new RollerIOTalonFX(Ports.FEEDER, false, 8.4),
        hopperSensor);
```

Each `new RollerIOTalonFX(...)` takes three values: the CAN ID, whether the motor is inverted, and the gearing.
This is where the IDs in `Ports.java` are used.

```visual robot-3d
description: The KitBot with its launcher motor marked. Below it are the motor's CAN ID and the line of your code that makes the motor.
part: launcher-motor
```

The drawing reads your code. Once the lines are in, it finds the CAN ID of the [launcher motor][launcher] and of the
[feeder motor][feeder], and the line that makes each one.

The `case SIM` line stays as it is. `Fuel.java` does not change at all: it asked for two `RollerIO` objects, and
it still gets two, and the sensor.

One number has to be found again on the real robot. `LAUNCHER_KV` fits the simulated motor. A Kraken turns faster
for each volt, so its kV is smaller. The tunable numbers and the graph are the tools for that.

Select **Check**. Then, if you like, select **Simulate** and run the intake. Nothing is different: the mode is
`SIM` here, so the program builds the Sim rollers and never makes a `RollerIOTalonFX` object.

```links
launcher: part launcher-motor
feeder: part feeder-motor
```
