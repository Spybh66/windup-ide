# A distance with a unit

In `FieldConstants.java`, add one more method at the end:

```java
/** How far the robot is from the middle of our hub. */
public static Distance distanceToGoal() {
  Pose2d pose = GlobalPoseEstimator.getInstance().getEstimatedPose();
  return Meters.of(pose.getTranslation().getDistance(goal()));
}
```

It returns a `Distance` and not a `double`. Whoever gets it has to say which unit they want, so meters are never taken
for inches.

In `Robot.java`, use it. Delete the import of `ShotPoint`, and add these:

```java
import static org.wpilib.units.Units.Meters;
```

```java
import org.wpilib.units.measure.Distance;
```

Then replace the four lines at the end of `logPose` with:

```java
Distance distance = FieldConstants.distanceToGoal();
Logger.recordOutput("Shot/Meters", distance.in(Meters));
```

The speed comes back in the next step.
