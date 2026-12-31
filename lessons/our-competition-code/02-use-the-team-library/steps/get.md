# Build both rollers

Change `get` so it uses the method:

```java
/** Builds the fuel mechanism with the hardware that fits where the code is running. */
public static Fuel get() {
  // The launcher motor is mounted facing the other way, so it turns clockwise for a positive voltage
  FlywheelActuator<TalonFXConfiguration> launcher =
      roller(NAME + "/Launcher", Ports.LAUNCHER, InvertedValue.Clockwise_Positive, 1.0, 0.004);
  FlywheelActuator<TalonFXConfiguration> feeder =
      roller(NAME + "/Feeder", Ports.FEEDER, InvertedValue.CounterClockwise_Positive, 8.4, 0.001);

  launcher.enableTunablePID(PIDSlot.SLOT_0, LAUNCHER_PID);
  return new Fuel(launcher, feeder, new HopperSensorIODigital(Ports.HOPPER_SENSOR));
}
```

The `switch` is gone from here, because `roller` makes that choice. The two calls show what differs between the
rollers and nothing else.

`enableTunablePID` puts the gains on the **Tuning** panel, under `Fuel`, `Launcher`, `PID`. You wrote a tunable number
for each gain before.

`Fuel` does not take these rollers yet. That is next.
