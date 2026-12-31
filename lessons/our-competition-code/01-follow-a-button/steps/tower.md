# A mechanism you can read

`Tower.java` is open. It is a mechanism like your `Fuel` class. Find [`shoot`][shoot]:

```java
public Command shoot() {
  return this.run(c -> {
        io.runCurrent(Amps.of(SHOOT_TORQUE_CURRENT.get()));
        c.park();
      })
      .whenCanceled(this::stop)
      .named("Shoot");
}
```

You wrote this shape yourself: `run`, `park`, `whenCanceled`, `named`. Two things are different:

- `runCurrent` instead of `setVolts`. Volts set how fast a motor tries to turn. **Current**, measured in amps, sets how
  hard it pushes. The tower should push fuel with the same force whether it is full or empty.
- `Amps.of(...)`. The number carries its **unit**, as in `Seconds.of(5.0)`. The compiler refuses volts where amps
  belong.

`SHOOT_TORQUE_CURRENT.get()` is a tunable number, like the ones you made. Its starting value is where it is
[made][number].

On line 3 of `my-trace.txt`, write that number of amps. Then select **Check**.

```links
shoot: code perry/frc/robot/subsystems/tower/Tower.java public Command shoot()
number: code perry/frc/robot/subsystems/tower/Tower.java SHOOT_TORQUE_CURRENT =
```
