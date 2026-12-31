# Write the intake command

Add this method to `Fuel.java`, after the [`stop` method][stop] and before the last `}` of the class:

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

Inside the lambda, the first two lines start both motors. The [launcher][launcher] motor also turns the
[intake rollers][intake]. The [feeder][feeder]'s number is negative, so it turns the way that carries fuel into the
hopper.

```visual fuel-path
description: The fuel mechanism from the side while the intake runs. The intake rollers pull fuel in off the floor, and the feeder carries it on into the hopper.
show: intake
```

Select **Check**.

```links
stop: code src/main/java/first/robot/subsystems/fuel/Fuel.java private void stop()
launcher: part launcher
intake: part intake
feeder: part feeder
```
