# The odometry object

Open `Drive.java` and find the variable `odometry`. It was in the file you were handed:

```java
private final DifferentialDriveOdometry odometry =
    new DifferentialDriveOdometry(new Rotation2d(), 0.0, 0.0, new Pose2d(2.0, 4.0, new Rotation2d()));
```

`DifferentialDriveOdometry` is a class from the robot library. The object does the arithmetic of "two sides
rolled this far, facing this way, so the robot is here".

The values in the brackets are where things start: facing straight ahead, both sides at 0 meters, with the robot
2 meters along the field and 4 meters across it.

A position and a facing together are called a **pose**. The library's class for one is `Pose2d`.

In `periodic`, this line feeds the object the newest inputs on every loop:

```java
odometry.update(new Rotation2d(inputs.headingRadians), inputs.leftPositionMeters, inputs.rightPositionMeters);
```

The object knows the pose. Nothing writes it down yet.
