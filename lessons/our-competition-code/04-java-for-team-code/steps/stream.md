# Streams: ask a list a question

To find the closest point, you could write a loop: look at each point, skip the ones too far away, and remember the best
so far. That is about ten lines. A **stream** says the same thing as a question.

In `ShotTable.java`, add this after the list:

```java
/** How far a shot may be from one we tried. */
private static final double REACH_METERS = 0.3;

/** The tried shot closest to a distance, or empty when none is near it. */
public static Optional<ShotPoint> closest(double meters) {
  return POINTS.stream()
      .filter(point -> Math.abs(point.meters() - meters) <= REACH_METERS)
      .min(Comparator.comparingDouble(point -> Math.abs(point.meters() - meters)));
}
```

Read it from top to bottom, one line at a time:

1. `stream()`: take the points one after another.
2. `filter(...)`: keep those for which this is true. Here, those at most 0.3 meters away.
3. `min(...)`: of what is left, give the one with the smallest value. Here, the smallest distance away.

`point -> ...` is a lambda, as in your commands. The stream calls it with each point.

`min` returns an Optional by itself. When the filter lets nothing through, there is no smallest one.
