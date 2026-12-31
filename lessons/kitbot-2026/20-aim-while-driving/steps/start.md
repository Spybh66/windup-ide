# Tell the robot where it starts

The robot works out its pose by adding up small moves. Adding moves only says how far it has come, so somebody
has to say where it began.

`RobotContainer.java` already does that. Find the constructor, `public RobotContainer() {`, and in it [this line][reset]:

```java
GlobalPoseEstimator.getInstance().resetPose(new Pose2d());
```

`new Pose2d()` is x 0, y 0 and a heading of 0. That is the same place as `FieldConstants.START`, but a reader has
to know that. Give the start its name, so the place is written down once and every command agrees on it:

```java
GlobalPoseEstimator.getInstance().resetPose(FieldConstants.START);
```

`resetPose` means "you are here". It replaces the pose the drive code has with the one you give it.

Select **Check**. When the simulation starts, `Drive/XMeters` and `Drive/YMeters` both read 0, as before.

On a real robot, the robot has to be set down where the code says it starts, facing the way the code says.

```links
reset: code src/main/java/first/robot/RobotContainer.java GlobalPoseEstimator.getInstance().resetPose(
```
