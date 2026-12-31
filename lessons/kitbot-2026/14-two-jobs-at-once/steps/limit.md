# A time limit

On a real field, another robot can be in the way. A blocked robot never reaches its target, so the drive never
ends. The routine would push until autonomous is over and launch nothing.

A **time limit**, also called a timeout, ends a command after a set time even if it has not finished. You put
one on [`launch`][launch] with `withTimeout`. Put one on the drive too. Then a blocked robot goes on and
launches from where it is.

In `getAutonomousCommand`, change the race line to this, with its comment:

```java
// The launcher spins up on the way. It is stopped when the drive ends.
c.awaitAny(DriveCommands.driveToPose(drive, target).withTimeout(Seconds.of(4.0)), fuel.spinUp());
```

`withTimeout` goes on the drive, straight after `driveToPose(drive, target)` and before the comma. The drive takes
about 1.2 seconds in the simulator, so you do not see the limit act there.

Select **Check**.

```links
launch: code src/main/java/first/robot/RobotContainer.java c.await(fuel.launch().withTimeout(Seconds.of(5.0)));
```
