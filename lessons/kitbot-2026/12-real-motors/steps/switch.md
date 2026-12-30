# The place that chooses

Open `FuelConstants.java` and look at `get`:

```java
public static Fuel get() {
  return switch (Constants.CURRENT_MODE) {
    case SIM -> new Fuel(new RollerIOSim(1.0, 0.004), new RollerIOSim(8.4, 0.001));
    // The real motors are added in a later lesson. Until then a real robot gets rollers that do nothing.
    case REAL -> new Fuel(new RollerIO() {}, new RollerIO() {});
  };
}
```

A **`switch`** picks one of several lines by the value in its brackets. Here it is a neater way to write an `if`
with one branch for each `Mode`.

In the simulator the `SIM` line runs, and the mechanism gets two simulated rollers. This is the only place in the
whole program that names `RollerIOSim`.

`new RollerIO() {}` makes an object straight from the interface, with nothing added. Both of the interface's
methods have a `default` block that is empty, so this roller does nothing. It is a stand-in until the real class
exists.

`DriveConstants.get()` has the same shape. Select **Check** to confirm both.
