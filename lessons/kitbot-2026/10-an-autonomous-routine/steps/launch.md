# Add the second step

The block of the routine is a coroutine, so the next step is the next line. Add it after the first `c.await`:

```java
c.await(fuel.launch().withTimeout(Seconds.of(5.0)));
```

The routine drives for one second. When that command has ended, it launches for five seconds, and then the
routine is over.

While the routine waits on the launch command, the drive has no command of its own, so the scheduler gives it its
default command. The sticks are at rest in autonomous, and the robot stands still.
