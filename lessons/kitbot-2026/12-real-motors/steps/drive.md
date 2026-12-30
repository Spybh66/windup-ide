# The drive on real motors

The real drive follows the same plan, with more parts. A `DriveIOTalonFX` class would implement `DriveIO` and
hold:

- **Four TalonFX objects**, with the IDs `LEFT_LEADER`, `LEFT_FOLLOWER`, `RIGHT_LEADER` and `RIGHT_FOLLOWER`.
  Each follower is told to copy its leader, so `setVolts` only talks to two motors.
- **One side inverted.** The motors on the two sides face opposite ways, so one side must be flipped for
  "forward" to mean the same thing on both.
- **A gyro**, to fill in `headingRadians`.
- **A conversion.** A motor reports its position in turns of the motor. The inputs are in meters. The KitBot's
  gearbox turns the wheel once for every 8.45 turns of the motor, and a 6 inch wheel rolls about 0.479 meters in
  one turn.

That conversion is one line of arithmetic:

```java
inputs.leftPositionMeters = motorRotations / 8.45 * 0.479;
```

Like the roller class, this is for the real robot and is not checked in the browser. Then one line of
`DriveConstants.get()` changes, and `Drive.java` stays as it is.

Before real motors are powered, a mentor should check current limits and wiring with you. Code that is safe in a
simulator can break a mechanism or hurt someone on a real robot.
