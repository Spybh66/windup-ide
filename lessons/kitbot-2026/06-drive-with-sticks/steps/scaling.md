# How fast is too fast

At full power this robot covers 5 meters in a second, and spins twice round in the same time. That is too much
for a new driver.

Open `Constants.java` and add two constants at the end of the class, before the last `}`:

```java
/** Full stick gives this share of the robot's top speed. Lower numbers make the robot gentler to drive. */
public static final double DRIVE_SCALING = 0.5;

/** Full stick gives this share of the robot's top turning speed. */
public static final double TURN_SCALING = 0.5;
```

With 0.5, a stick pushed all the way asks for half of what the drive can do. When you are a better driver, this
is where you turn the robot up.
