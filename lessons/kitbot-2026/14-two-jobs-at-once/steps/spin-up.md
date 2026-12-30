# A command that gets ready

Your `launch` command does two jobs: it gets the launcher up to speed, and then it feeds fuel into it. Only the
feeding has to wait until the robot has arrived. A command that does just the first job can run during the drive.

In `Fuel.java`, add this method after `eject` and before `launch`:

```java
/** Gets the launcher up to speed and holds the fuel back, ready for a launch. */
public Command spinUp() {
  return this.run(
          c -> {
            launcher.setVolts(FuelConstants.LAUNCH_LAUNCHER_VOLTS);
            feeder.setVolts(FuelConstants.SPIN_UP_FEEDER_VOLTS);
            c.park();
          })
      .whenCanceled(this::stop)
      .named("Spin Up");
}
```

The feeder turns backward, so no fuel reaches the launcher yet.

The command ends with `c.park()`, so it never finishes by itself. It runs until something cancels it. The next
step depends on that.

Select **Check**.
