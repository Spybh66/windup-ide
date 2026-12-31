# Feed when it is ready

A fixed wait of one second is a guess about the launcher. You can wait for the thing that matters instead: the
speed.

The command gets two loops. The first runs until the launcher is at speed. The second runs until the command is
canceled. Between them the feeder turns forward.

In `Fuel.java`, change `launch` to this:

```java
/** Gets the launcher up to speed, then feeds fuel into it until the command is stopped. */
public Command launch() {
  return this.run(
          c -> {
            feeder.setVolts(FuelConstants.SPIN_UP_FEEDER_VOLTS);
            while (!launcherAtSpeed()) {
              runLauncher(FuelConstants.LAUNCHER_ROTATIONS_PER_SECOND);
              c.yield();
            }

            feeder.setVolts(FuelConstants.LAUNCH_FEEDER_VOLTS);
            while (true) {
              runLauncher(FuelConstants.LAUNCHER_ROTATIONS_PER_SECOND);
              c.yield();
            }
          })
      .whenCanceled(this::stop)
      .named("Launch");
}
```

`!` means "not": the first loop repeats while the launcher is not at speed. Each loop needs its `c.yield()`.
Without it the whole robot program freezes.

1. Select **Simulate**, then **Enable teleop**.
2. Select **Use the keyboard as a gamepad**.
3. Click on this text, hold **P** for four seconds, then let go.
4. Select **Check**.

The drawing shows the volts and the speeds while you hold **P**. The feeder turns forward when the launcher comes
close to 70.

```visual live-rollers
description: The rollers of the KitBot from the side, turning as your program turns them. The volts and the speed of the launcher and of the feeder stand below.
```

The launcher settles just over 70. Getting there takes about two seconds, twice as long as the fixed wait. The
next lessons make it faster.
