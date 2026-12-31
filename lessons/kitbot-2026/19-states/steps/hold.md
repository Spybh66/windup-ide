# What to do in between

Nothing sets the state back to `IDLE` yet. A robot with a full hopper can also do better than wait: if the
launcher already turns at half speed, a launch starts sooner.

In `FuelConstants.java`, add this above the comment of [`get`][get]:

```java
/** With fuel in the hopper the launcher keeps turning at this speed, so a launch starts sooner. */
public static final double READY_ROTATIONS_PER_SECOND = 35.0;
```

In `Fuel.java`, add this method after [`launcherAtSpeed`][at-speed]:

```java
/** Runs when no other fuel command does. With fuel in the hopper, it keeps the launcher turning. */
public Command hold() {
  return this.run(
          c -> {
            while (true) {
              if (hopperInputs.full) {
                state = State.READY;
                runLauncher(FuelConstants.READY_ROTATIONS_PER_SECOND);
              } else {
                state = State.IDLE;
                stop();
              }
              c.yield();
            }
          })
      .whenCanceled(this::stop)
      .named("Hold");
}
```

The loop asks about the hopper on every pass, so the state follows the sensor.

`c.yield();` goes after the whole `if` and `else`, inside the loop. If it is inside the `else` only, a full hopper
makes the loop run forever without letting anything else have a turn.

Select **Check**.

```links
get: code src/main/java/first/robot/subsystems/fuel/FuelConstants.java public static Fuel get() {
at-speed: code src/main/java/first/robot/subsystems/fuel/Fuel.java private boolean launcherAtSpeed() {
```
