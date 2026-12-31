# Why it reads from top to bottom

Look at the block of the command again:

```java
launcher.setVolts(FuelConstants.LAUNCH_LAUNCHER_VOLTS);
feeder.setVolts(FuelConstants.SPIN_UP_FEEDER_VOLTS);
c.wait(Seconds.of(FuelConstants.SPIN_UP_SECONDS));
feeder.setVolts(FuelConstants.LAUNCH_FEEDER_VOLTS);
c.park();
```

It reads like the list of steps on the first page of this lesson. [Start the launcher][start],
[hold the fuel back][hold], [wait a second][wait], [feed, wait until stopped][feed].

That is unusual for robot code. The robot's loop runs 50 times each second and must never stop to wait. If
`robotPeriodic` waited one second, the drive would not hear the sticks for one second.

A command can wait because of the object `c`. `c.wait`, `c.park` and `c.yield` all hand the turn back to the
scheduler. The rest of the robot keeps running, and the command carries on from the same line later. Code that can
pause partway and carry on like that is called a **coroutine**.

If the driver lets go during the wait, the command is canceled right there. The lines after `c.wait` never run,
and [`stop`][stop] does.

Play the command, or drag the time to look at one moment:

```visual command-timeline
description: The launch command when the driver holds the button for four seconds. It spins up for one second, feeds until the button is let go, and then both rollers stop.
step: Spin up, 1, the launcher speeds up while the feeder turns backward and holds the fuel
step: Feed, 3, the feeder turns forward and pushes fuel into the launcher
step: Let go, 0.5, the command is canceled and stop switches both rollers off
```

```links
start: code src/main/java/first/robot/subsystems/fuel/Fuel.java launcher.setVolts(FuelConstants.LAUNCH_LAUNCHER_VOLTS);
hold: code src/main/java/first/robot/subsystems/fuel/Fuel.java feeder.setVolts(FuelConstants.SPIN_UP_FEEDER_VOLTS);
wait: code src/main/java/first/robot/subsystems/fuel/Fuel.java c.wait(Seconds.of(FuelConstants.SPIN_UP_SECONDS));
feed: code src/main/java/first/robot/subsystems/fuel/Fuel.java feeder.setVolts(FuelConstants.LAUNCH_FEEDER_VOLTS); c.park();
stop: code src/main/java/first/robot/subsystems/fuel/Fuel.java private void stop()
```

Answer the two questions, then select **Check**.
