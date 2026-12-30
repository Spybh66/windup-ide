# A speed, a guess and a correction

A closed loop needs to know what speed to aim for, and how to turn a missing speed into volts.

- The **target** is the speed you want.
- **kV** is a good first guess: the volts for each rotation per second. 12 volts turn this motor at about 89
  rotations per second, and 12 / 89 is 0.135.
- **kP** is the correction: extra volts for each rotation per second that is missing.

In `FuelConstants.java`, add these after the `SPIN_UP_SECONDS` line and above the comment of `get`:

```java
/** How fast the launcher turns while it launches. */
public static final double LAUNCHER_ROTATIONS_PER_SECOND = 70.0;

/** Volts for each rotation per second: 12 volts turn this motor at about 89, and 12 / 89 is 0.135. */
public static final double LAUNCHER_KV = 0.135;

/** Extra volts for each rotation per second the launcher is too slow. */
public static final double LAUNCHER_KP = 0.05;

/** How close to its speed the launcher must be before it is fed. */
public static final double LAUNCHER_TOLERANCE_ROTATIONS_PER_SECOND = 3.0;
```

The last one says how close counts as fast enough.

Keep the old constants, because the code still uses them. 0.05 is a careful first value for kP. A later lesson
finds a better one.

Select **Check**.
