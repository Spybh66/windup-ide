# Stop when it is full

The code can see a full hopper. The intake command should act on it, so the driver does not have to.

`c.waitUntil(...)` pauses the command until the answer to a question is true. You give it the question as a
lambda, and it asks again every loop. When the answer is true, the block carries on with the next line.

In `Fuel.java`, change `intake` to:

```java
/** Picks fuel up off the floor and carries it into the hopper, until the hopper is full. */
public Command intake() {
  return this.run(
          c -> {
            launcher.setVolts(FuelConstants.INTAKE_LAUNCHER_VOLTS);
            feeder.setVolts(FuelConstants.INTAKE_FEEDER_VOLTS);
            c.waitUntil(() -> hopperInputs.full);
            stop();
          })
      .whenCanceled(this::stop)
      .named("Intake");
}
```

`c.waitUntil(...)` takes the place of `c.park()`. After the wait, `stop()` turns the rollers off and the block
ends, so the command is over.

Keep both kinds of stopping. `whenCanceled` runs only when something cancels the command, such as the driver. A
command that ends by itself does not run it, so without `stop();` the rollers keep turning.

Select **Check**. The next step runs it.
