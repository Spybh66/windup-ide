# The container

Find [this line][container] in the `Robot()` block:

```java
container = new RobotContainer();
```

`new RobotContainer()` makes an object from the class `RobotContainer`, and the `=` puts it in the variable
`container`.

Select **Show the file** to see `RobotContainer.java`. It is short. It is the place where the robot's mechanisms
are built and, later, where the driver's buttons are given jobs.

[One mechanism][drive] is built already:

```java
private final Drive drive = DriveConstants.get();
```

`DriveConstants.get()` is a method of the handed-out code. It builds the whole swerve drive: four modules, eight
motors. In the simulator it builds simulated ones.

The [line with `resetPose`][pose] tells the drive code where the robot starts. A later lesson looks at the robot's
place on the field. Leave the line as it is.

The fuel mechanism is missing. You will write it over the next lessons, and add it here.

```links
container: code src/main/java/first/robot/Robot.java container = new RobotContainer();
drive: code src/main/java/first/robot/RobotContainer.java private final Drive drive = DriveConstants.get();
pose: code src/main/java/first/robot/RobotContainer.java GlobalPoseEstimator.getInstance().resetPose(new Pose2d());
```
