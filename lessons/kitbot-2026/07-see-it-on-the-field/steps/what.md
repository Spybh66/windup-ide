# Where is the robot?

The robot drives, and the simulator shows numbers. It would be better to see where the robot is.

A robot works that out from its sensors. Each module reports how far its wheel has rolled and which way it
points, and a sensor called a gyro reports which way the robot faces. Adding all of that up, loop after loop,
gives the robot's place on the field. Doing that is called **odometry**.

The handed-out drive code does the odometry for you. The answer is a **pose**: a position and a facing together.

- **x** is how far along the field, in meters.
- **y** is how far across the field, in meters. Positive y is to the left when you look along x.
- **heading** is which way the robot faces. Positive is counterclockwise.

In the simulator the robot starts in the middle of the field at x 0 and y 0, facing along x. The
[`resetPose` line][reset] in `RobotContainer.java` says so. `new Pose2d()` is the pose with x 0, y 0 and heading 0.

In this lesson your code reads the pose and logs it.

This lesson continues from the last one. If you skipped it, select **Start with this lesson's code** first.

```links
reset: code src/main/java/first/robot/RobotContainer.java GlobalPoseEstimator.getInstance().resetPose(new Pose2d());
```
