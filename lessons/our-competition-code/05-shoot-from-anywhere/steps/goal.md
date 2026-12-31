# Which hub is ours?

There are two hubs, one for each alliance, and a robot scores in its own. You learn your color just before a match. So
the goal cannot be a constant. It has to be a method.

The two halves of the field are the same, turned half a turn. The middle of the field is x 0, y 0 in this program, so a
half turn changes the sign of both numbers. The red hub is at x 3.645, and the blue one at x -3.645.

In `FieldConstants.java`, select **Add the code for me** for the imports. Then rename `GOAL` and change its comment:

```java
/** The middle of the red alliance's hub. */
public static final Translation2d RED_GOAL = new Translation2d(3.645, 0.0);
```

At the end of the class, before the last `}`, add:

```java
/** The middle of our own hub. With no alliance set, it is the red one. */
public static Translation2d goal() {
  boolean blue = MatchState.getAlliance().orElse(Alliance.RED) == Alliance.BLUE;
  return blue ? flip(RED_GOAL) : RED_GOAL;
}

/** The same place for the other alliance: half a turn around the middle of the field. */
public static Translation2d flip(Translation2d place) {
  return new Translation2d(-place.getX(), -place.getY());
}
```

You know every part of the first method: an Optional, `orElse` and `? :`.

In `DriveCommands.java`, `goalHeadingError` still uses the constant. Change its line to:

```java
Translation2d toGoal = FieldConstants.goal().minus(pose.getTranslation());
```

`Robot.java` uses it too. That is for the next step, and until then the project does not build.

Perry's flip looks different: it takes the place away from the length of the field. Its x 0 is at a corner and not in the
middle. Find out where a program counts from before you copy its numbers.
