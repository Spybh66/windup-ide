# Use the table

Log what the table says about where the robot is. In `Robot.java`, add two imports:

```java
import first.robot.subsystems.fuel.ShotPoint;
import first.robot.subsystems.fuel.ShotTable;
```

At the end of `logPose`, add:

```java
double meters = pose.getTranslation().getDistance(FieldConstants.GOAL);
double speed = ShotTable.closest(meters).map(ShotPoint::rotationsPerSecond).orElse(0.0);
Logger.recordOutput("Shot/Meters", meters);
Logger.recordOutput("Shot/TableSpeed", speed);
```

The second line is the one from the start of this lesson. In words: find the closest point, take its speed, and if there
is no point, use 0.

`ShotPoint::rotationsPerSecond` is a short way to write `point -> point.rotationsPerSecond()`.
