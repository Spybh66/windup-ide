# Use it on a real robot

Open `FuelConstants.java`. Add an import under the `Constants` one:

```java
import first.robot.Ports;
```

Then replace the comment and the `case REAL` line in `get` with these two lines:

```java
// The launcher motor is mounted facing the other way, so it is inverted
case REAL -> new Fuel(new RollerIOTalonFX(Ports.LAUNCHER, true, 1.0), new RollerIOTalonFX(Ports.FEEDER, false, 8.4));
```

Each `new RollerIOTalonFX(...)` takes three values: the CAN ID, whether the motor is inverted, and the gearing.
This is where the IDs in `Ports.java` are used.

The `case SIM` line stays as it is. `Fuel.java` does not change at all: it asked for two `RollerIO` objects, and
it still gets two.

Select **Check**. Then, if you like, select **Simulate** and run the intake. Nothing is different: the mode is
`SIM` here, so the program builds the Sim rollers and never makes a `RollerIOTalonFX` object.
