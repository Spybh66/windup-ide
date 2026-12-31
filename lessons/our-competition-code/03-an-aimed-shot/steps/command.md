# Two commands at once, then a third

Select **Add the file for me**. It adds `ShotCommands.java`, with the imports in it. Write this inside the class, under
the `private ShotCommands() {}` line:

```java
/**
 * Turns to the goal and gets the launcher up to speed, both at once, then launches when the shot is ready.
 *
 * @param forward -1 to 1, how the driver moves the robot away from them while it aims
 * @param left -1 to 1, how the driver moves the robot to the left while it aims
 * @param ready true when the robot is aimed and the launcher is at speed
 */
public static Command aimedShot(
    Drive drive, Fuel fuel, DoubleSupplier forward, DoubleSupplier left, Trigger ready) {
  return Command.requiring(drive, fuel)
      .executing(
          c -> {
            Logger.recordOutput("Shot/Step", "Getting ready");
            c.fork(DriveCommands.aimAtGoal(drive, forward, left), fuel.spinUp());
            c.waitUntil(ready);

            Logger.recordOutput("Shot/Step", "Launching");
            c.await(fuel.launch());
          })
      .named("Aimed Shot");
}
```

Read the middle, the part with `c`:

1. `c.fork` starts two commands and goes straight on. The robot turns while the launcher spins up.
2. `c.waitUntil(ready)` stops here until the shot is ready. The two commands go on by themselves.
3. `c.await(fuel.launch())` starts the launch and stays with it.

`launch` uses the fuel mechanism, and so does `spinUp`. A mechanism runs one command at a time, so `launch` takes the
place of `spinUp`. The aiming uses the drive and goes on.

When the driver lets go, the shot ends, and everything it started ends with it.

`Command.requiring(drive, fuel)` lists both mechanisms, so the default commands of both stay away for the whole shot.
