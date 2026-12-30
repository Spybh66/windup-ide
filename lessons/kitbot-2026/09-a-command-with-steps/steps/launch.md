# Write the launch command

Add this method to `Fuel.java`, after `eject`:

```java
/** Gets the launcher up to speed, then feeds fuel into it until the command is stopped. */
public Command launch() {
  return this.run(
          c -> {
            launcher.setVolts(FuelConstants.LAUNCH_LAUNCHER_VOLTS);
            feeder.setVolts(FuelConstants.SPIN_UP_FEEDER_VOLTS);
            c.wait(Seconds.of(FuelConstants.SPIN_UP_SECONDS));
            feeder.setVolts(FuelConstants.LAUNCH_FEEDER_VOLTS);
            c.park();
          })
      .whenCanceled(this::stop)
      .named("Launch");
}
```

It has the shape of `intake`, with two more lines in the middle.

`c.wait(...)` pauses the command for the time given. `FuelConstants.SPIN_UP_SECONDS` is 1.0.
