# A launcher that takes any speed

`spinUp` and `launch` read the speed from one tunable number. They should take it from whoever starts them. The robot
moves while it aims, so they need a speed that is asked for again every loop. You did this for the sticks: hand over
code, not a number. For a `double` that is a `DoubleSupplier`. For anything else it is a `Supplier<...>`.

In `Fuel.java`, add two imports:

```java
import java.util.function.Supplier;
```

```java
import org.wpilib.units.measure.AngularVelocity;
```

Under the line of `state`, remember what the launcher was asked for:

```java
private AngularVelocity launcherTarget = RotationsPerSecond.zero();
```

Replace `runLauncher` and `launcherAtSpeed` with these three methods:

```java
/** Tells the launcher's motor to hold a speed. The motor works out the current by itself. */
private void runLauncher(AngularVelocity target) {
  launcherTarget = target;
  launcher.runVelocity(target, PIDSlot.SLOT_0);
  Logger.recordOutput("Fuel/LauncherTarget", target.in(RotationsPerSecond));
}

/** True when the launcher is close enough to the speed it was last asked for. */
private boolean launcherAtSpeed() {
  AngularVelocity tolerance = RotationsPerSecond.of(FuelConstants.LAUNCHER_TOLERANCE_ROTATIONS_PER_SECOND);
  return launcher.getVelocity().isNear(launcherTarget, tolerance);
}

/** The speed for a launch without aiming, from the dashboard. */
private static AngularVelocity dashboardSpeed() {
  return RotationsPerSecond.of(FuelConstants.LAUNCHER_ROTATIONS_PER_SECOND.get());
}
```

In `hold`, the line for the ready speed becomes:

```java
runLauncher(RotationsPerSecond.of(FuelConstants.READY_ROTATIONS_PER_SECOND));
```

Then change `spinUp`:

```java
/** Gets the launcher up to speed and holds the fuel back, ready for a launch. */
public Command spinUp() {
  return spinUp(Fuel::dashboardSpeed);
}

/** Like spinUp, at a speed that is asked for again every loop. */
public Command spinUp(Supplier<AngularVelocity> speed) {
  return this.run(
          c -> {
            state = State.READY;
            feeder.runVoltage(Volts.of(FuelConstants.SPIN_UP_FEEDER_VOLTS));
            while (true) {
              runLauncher(speed.get());
              c.yield();
            }
          })
      .whenCanceled(this::stop)
      .named("Spin Up");
}
```

And `launch`:

```java
/** Gets the launcher up to speed, then feeds fuel into it until the command is stopped. */
public Command launch() {
  return launch(Fuel::dashboardSpeed);
}

/** Like launch, at a speed that is asked for again every loop. */
public Command launch(Supplier<AngularVelocity> speed) {
  return this.run(
          c -> {
            state = State.LAUNCHING;
            feeder.runVoltage(Volts.of(FuelConstants.SPIN_UP_FEEDER_VOLTS));
            runLauncher(speed.get());
            while (!launcherAtSpeed()) {
              c.yield();
              runLauncher(speed.get());
            }

            feeder.runVoltage(Volts.of(FuelConstants.LAUNCH_FEEDER_VOLTS));
            while (true) {
              runLauncher(speed.get());
              c.yield();
            }
          })
      .whenCanceled(this::stop)
      .named("Launch");
}
```

There are two methods named `launch`. Java tells them apart by what you hand over. The one with nothing uses the
dashboard's speed, so your autonomous routines and the **I** button work as before.
