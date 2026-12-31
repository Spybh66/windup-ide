# Add the second step

The block of the routine is a coroutine, so the next step is the next line. Add it after the first `c.await`:

```java
c.await(fuel.launch().withTimeout(Seconds.of(5.0)));
```

The routine drives for one second. When that command has ended, it launches for five seconds, and then the
routine is over.

```visual command-timeline
description: The routine. The robot drives for one second. Then the launch command runs for five seconds: one second of spin up and four seconds of feeding. Then both rollers stop.
step: Drive, 1, the robot drives forward until its time is over
step: Spin up, 1, the launch command starts and the feeder holds the fuel back
step: Feed, 4, the feeder pushes fuel into the launcher until the five seconds of the launch are over
step: Done, 0.5, the launch is canceled and both rollers stop
```

While the routine waits on the launch command, the drive has no command of its own, so the scheduler gives it its
[default command][default]. The sticks are at rest in autonomous, and the robot stands still.

```links
default: code src/main/java/first/robot/RobotContainer.java drive.setDefaultCommand(
```
