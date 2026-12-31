# Log the pose

Open `Robot.java`. Add two imports, each in its place in the list:

```java
import frc.robot.GlobalPoseEstimator;
```

```java
import org.wpilib.math.geometry.Pose2d;
```

Then add this method after [`robotPeriodic`][periodic]:

```java
/** Logs where the robot is as three plain numbers, which are easy to read and to graph. */
private void logPose() {
  Pose2d pose = GlobalPoseEstimator.getInstance().getEstimatedPose();
  Logger.recordOutput("Drive/XMeters", pose.getX());
  Logger.recordOutput("Drive/YMeters", pose.getY());
  Logger.recordOutput("Drive/HeadingDegrees", pose.getRotation().getDegrees());
}
```

And call it from `robotPeriodic`, on the line after the [scheduler runs][scheduler]:

```java
logPose();
```

`GlobalPoseEstimator` is the object in the handed-out code that knows where the robot is. There is only one, and
`GlobalPoseEstimator.getInstance()` gives it to you. `getEstimatedPose()` asks it for the pose at this moment.

`Pose2d` is the robot library's class for a pose. `getX()` and `getY()` give the position in meters.
`getRotation().getDegrees()` gives the heading in degrees, from -180 to 180.

Each `Logger.recordOutput` takes a name and a value. The name is text in double quotes. The `/` in it sorts the
value into a folder named `Drive` in the log.

```links
periodic: code src/main/java/first/robot/Robot.java public void robotPeriodic()
scheduler: code src/main/java/first/robot/Robot.java Scheduler.getDefault().run();
```
