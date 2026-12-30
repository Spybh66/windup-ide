# Run the scheduler every loop

Go back to `Robot.java`. Its `robotPeriodic` method starts with a comment that has no code under it. Add this
line under that comment:

```java
Scheduler.getDefault().run();
```

Read it from left to right. It is two calls in a row:

- `Scheduler.getDefault()` asks for the robot's **scheduler** object.
- `.run()` calls the `run` method of that object.

The scheduler is the part of the robot library that runs the robot's work. Each piece of work is called a
**command**. Every loop, `run()` lets every running command take its next step. It also lets each mechanism read
its sensors. Without this line the drive would never even look at its wheels.

Select **Check**. The first build of this project takes longer than usual. It downloads three libraries: the
commands library, the logging library, and the library for the Kraken motors. That needs a network connection.
