# Write the intake command

Add this method to `Fuel.java`, after the `stop` method and before the last `}` of the class:

```java
/** Picks fuel up off the floor and carries it into the hopper, for as long as the command runs. */
public Command intake() {
  return this.run(
          c -> {
            launcher.setVolts(FuelConstants.INTAKE_LAUNCHER_VOLTS);
            feeder.setVolts(FuelConstants.INTAKE_FEEDER_VOLTS);
            c.park();
          })
      .whenCanceled(this::stop)
      .named("Intake");
}
```

`public Command intake()` is a method that gives back a `Command` object. Calling `intake()` does not run the
intake. It builds the command and hands it over, and the scheduler runs it later.

`this` means "this object", the fuel mechanism. `this.run(...)` makes a command that belongs to it.

Inside the lambda, the first two lines start both rollers. The feeder's number is negative, so it turns the way
that carries fuel into the hopper.

Select **Check**.
