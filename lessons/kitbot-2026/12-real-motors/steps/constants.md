# Two numbers about the real drivetrain

The simulated drivetrain works in meters from the start. A real motor reports its position in turns of the motor.
The real drive class needs two numbers to turn that into what the inputs promise.

Open `DriveConstants.java` and add these after `DISTANCE_TOLERANCE`:

```java
/** How far the robot rolls for one turn of a drive motor: the wheel's rim, divided by the gearbox ratio. */
public static final double METERS_PER_MOTOR_ROTATION = Math.PI * 0.1524 / 8.45;

/** The distance between the left wheels and the right wheels. Measure it on your robot. */
public static final double TRACK_WIDTH_METERS = 0.56;
```

The KitBot's wheels are 6 inches across, which is 0.1524 meters. `Math.PI` times that is the distance round the
rim: how far the robot rolls for one turn of the wheel. The gearbox turns the wheel once for every 8.45 turns of
the motor, so the rim is divided by 8.45.

A constant can be worked out from other numbers, as this one is. Java does the arithmetic once.

The **track width** is the distance between the two sides. The 0.56 here is a starting value. On a real robot,
measure it with a tape measure and put your own number in.
