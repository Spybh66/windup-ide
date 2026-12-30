# Two numbers to tune

The command needs two numbers. They are constants of the drive, so they go in `DriveConstants.java`. Add them
after `TURN_SCALING`:

```java
/** Volts asked for per meter still to go, when driving a set distance. */
public static final double DISTANCE_KP = 6.0;

/** Close enough to count as there, in meters. */
public static final double DISTANCE_TOLERANCE = 0.05;
```

`DISTANCE_KP` is the number the error is multiplied by. Teams call it **kP**: k for constant, P for proportional.
With 6.0, one meter of error asks for 6 volts.

`DISTANCE_TOLERANCE` is how close counts as there. A robot never stops at exactly 1.000 meters, so the command
needs to know when to call it done. 0.05 meters is 5 centimeters.
