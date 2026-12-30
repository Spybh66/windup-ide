# Why it reads from top to bottom

Look at the block of the command again:

```java
launcher.setVolts(FuelConstants.LAUNCH_LAUNCHER_VOLTS);
feeder.setVolts(FuelConstants.SPIN_UP_FEEDER_VOLTS);
c.wait(Seconds.of(FuelConstants.SPIN_UP_SECONDS));
feeder.setVolts(FuelConstants.LAUNCH_FEEDER_VOLTS);
c.park();
```

It reads like the list of steps on the first page of this lesson. Start the launcher, hold the fuel back, wait a
second, feed, wait until stopped.

That is unusual for robot code. The robot's loop runs 50 times each second and must never stop to wait. If
`robotPeriodic` waited one second, the drive would not hear the sticks for one second.

A command can wait because of the object `c`. `c.wait`, `c.park` and `c.yield` all hand the turn back to the
scheduler. The rest of the robot keeps running, and the command carries on from the same line later. Code that can
pause partway and carry on like that is called a **coroutine**.

If the driver lets go during the wait, the command is canceled right there. The lines after `c.wait` never run,
and `stop` does.
