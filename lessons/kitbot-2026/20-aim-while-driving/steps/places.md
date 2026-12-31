# Places on the field

The robot cannot aim at something unless the program knows where it is. Places like this go in one file, so that
every command reads the same numbers.

Select **Add the file for me**. It adds `FieldConstants.java`, with its three imports already in it. Then type
these lines inside the class, under the `private FieldConstants() {}` line:

```java
/** The middle of the hub the robot launches at. */
public static final Translation2d GOAL = new Translation2d(3.645, 0.0);

/** Where the robot is when the program starts: in the middle of the field, facing the goal. */
public static final Pose2d START = new Pose2d(0.0, 0.0, new Rotation2d());
```

The middle of the field is x 0 and y 0. The goal is a hub, 3.645 meters down the field from there, so its x is
3.645 and its y is 0.

A `Translation2d` is a place: an x and a y. A `Pose2d` is a place and a **heading**, the way something faces. The
goal does not face anywhere that matters, so it is a `Translation2d`. The robot does, so its start is a `Pose2d`.
`new Rotation2d()` is a heading of zero, which faces straight down the field.

A real robot aims at the hub of its own alliance. This lesson uses one hub.
