# Spin up by speed too

`spinUp` must aim for the same speed as `launch`, or the launcher has to change speed when the robot arrives.

`c.park()` waits and does nothing. Closed loop control has to do something every loop, so the park becomes a
loop. In `Fuel.java`, change `spinUp` to this:

```java
/** Gets the launcher up to speed and holds the fuel back, ready for a launch. */
public Command spinUp() {
  return this.run(
          c -> {
            feeder.setVolts(FuelConstants.SPIN_UP_FEEDER_VOLTS);
            while (true) {
              runLauncher(FuelConstants.LAUNCHER_ROTATIONS_PER_SECOND);
              c.yield();
            }
          })
      .whenCanceled(this::stop)
      .named("Spin Up");
}
```

Then clean up the lines that nothing uses:

- In `Fuel.java`, delete the line `import static org.wpilib.units.Units.Seconds;`.
- In `FuelConstants.java`, delete `LAUNCH_LAUNCHER_VOLTS` and `SPIN_UP_SECONDS`.

1. Select **Simulate**, then **Enable autonomous**.
2. Wait about eight seconds.
3. Select **Check**.
