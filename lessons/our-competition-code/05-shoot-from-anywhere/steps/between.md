# The speeds in between

The table has 69 for 3.0 meters and 73 for 3.5 meters. What about 3.25? Halfway between the distances, so halfway between
the speeds: 71. This is called **interpolation**, and WPILib has a class that does it.

In `ShotTable.java`, select **Add the code for me** for the imports. Then add this under the list:

```java
// The same shots by distance. It works out the speeds in between.
private static final InterpolatingDoubleTreeMap SPEEDS = new InterpolatingDoubleTreeMap();

static {
  for (ShotPoint point : POINTS) {
    SPEEDS.put(point.meters(), point.rotationsPerSecond());
  }
}
```

A `static { }` block runs once, when the program first uses the class. This one copies every point into the map.

`for (ShotPoint point : POINTS)` is a loop over a list: do this for each point in it.

At the end of the class, add:

```java
/** The launcher speed for a distance, worked out from the two tried shots around it. */
public static AngularVelocity speedFor(Distance distance) {
  return RotationsPerSecond.of(SPEEDS.get(distance.in(Meters)));
}

/** True when the table has a shot near this distance. */
public static boolean inRange(Distance distance) {
  return closest(distance.in(Meters)).isPresent();
}
```

Why both? Outside the table, `speedFor` gives the speed of the last point, which is wrong there. `inRange` tells the shot
to wait.

In `Robot.java`, add the import of `RotationsPerSecond` beside the one for `Meters`, and log the speed at the end of
`logPose`:

```java
Logger.recordOutput("Shot/TableSpeed", ShotTable.speedFor(distance).in(RotationsPerSecond));
```
