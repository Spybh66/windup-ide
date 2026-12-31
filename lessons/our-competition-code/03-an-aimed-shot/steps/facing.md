# Is it pointing at the goal?

`aimAtGoal` works out how far the robot has to turn. The question "is it aimed?" needs the same number. Code that two
methods need goes into a method of its own.

In `DriveCommands.java`, add these two at the end of the class, before the last `}`:

```java
/** How far the robot has to turn to face the goal, in radians. */
private static double goalHeadingError() {
  // The arrow from the robot to the goal, and the heading that points along it
  Pose2d pose = GlobalPoseEstimator.getInstance().getEstimatedPose();
  Translation2d toGoal = FieldConstants.GOAL.minus(pose.getTranslation());
  Rotation2d goalHeading = new Rotation2d(Math.atan2(toGoal.getY(), toGoal.getX()));
  return goalHeading.minus(pose.getRotation()).getRadians();
}

/** True while the robot's front points at the goal. */
public static boolean facingGoal() {
  return Math.abs(goalHeadingError()) < AIM_TOLERANCE_RADIANS;
}
```

Add the tolerance near the top, under `HEADING_TOLERANCE_RADIANS`:

```java
/** How close to the goal's direction the front must point before a shot. */
public static final double AIM_TOLERANCE_RADIANS = Math.toRadians(3.0);
```

In [`aimAtGoal`][aim], use the method in place of the lines you moved:

```java
// Proportional control turns the robot. The driver has no part in it.
Pose2d pose = GlobalPoseEstimator.getInstance().getEstimatedPose();
double headingError = goalHeadingError();
```

Moving code without changing what it does is called **refactoring**. The two can never disagree about where the goal is.

```links
aim: code src/main/java/first/robot/commands/DriveCommands.java public static Command aimAtGoal(
```
