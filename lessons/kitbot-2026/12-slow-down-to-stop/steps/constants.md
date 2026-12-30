# Numbers to tune

In `DriveCommands.java`, replace the `MAX_DRIVE_METERS_PER_SECOND` line with these:

```java
// Driving to a pose: the farther away the robot is, the faster it goes, up to a limit
public static final double DRIVE_KP = 2.5;
public static final double TURN_KP = 4.0;
public static final double MAX_DRIVE_METERS_PER_SECOND = 2.0;
public static final double MAX_TURN_RADIANS_PER_SECOND = 3.0;

/** How close counts as there. */
public static final double POSITION_TOLERANCE_METERS = 0.05;

public static final double HEADING_TOLERANCE_RADIANS = Math.toRadians(3.0);
```

`DRIVE_KP` is the number the position error is multiplied by. Teams call it **kP**: k for constant, P for
proportional. With 2.5, one meter of error asks for 2.5 meters per second. `TURN_KP` does the same job for the
heading.

The two `MAX` constants are top speeds. Far from the target, error times kP could ask for more than is safe.

The two tolerances say how close counts as there. A robot never stops at exactly 1.000 meters, so the command
needs to know when to call it done. 0.05 meters is 5 centimeters.

`Math.toRadians(3.0)` changes 3 degrees into radians, because the heading error will be in radians.
