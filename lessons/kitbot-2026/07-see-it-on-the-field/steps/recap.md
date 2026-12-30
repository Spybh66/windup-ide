# What you learned

The robot knows where it is, and you can see it. You used:

- **Odometry**: working out the robot's place from its wheels and its gyro. The handed-out code does it.
- **Pose**: x, y and heading together. `Pose2d` is the class for one.
- **Inputs and outputs**: inputs come from the hardware, outputs are what the code works out. Both are logged.
- `Logger.recordOutput(name, value)`: logs one output under a name.
- `GlobalPoseEstimator.getInstance().getEstimatedPose()`: asks the drive code where the robot is.
- **AdvantageScope**: shows a logged pose on a model of the field.

Logging is how a team finds out what the robot really did. Next, driving that does not depend on which way the
robot faces.
