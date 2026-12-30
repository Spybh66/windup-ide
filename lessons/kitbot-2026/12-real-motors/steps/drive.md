# The drive on real motors

Select **Add the file for me**. `DriveIOTalonFX.java` opens. It follows the plan of the roller class, with four
motors.

**Leader and follower.** Each side has two motors turning the same wheels. Find these lines in the constructor:

```java
leftFollower.setControl(new Follower(Ports.LEFT_LEADER, MotorAlignmentValue.Aligned));
rightFollower.setControl(new Follower(Ports.RIGHT_LEADER, MotorAlignmentValue.Aligned));
```

A `Follower` request tells a motor to copy another one. After that, `setVolts` only talks to the two leaders, and
the inputs are only read from the two leaders.

**One side inverted.** The motors on the two sides face opposite ways. With the same settings, "positive" would
drive one side forward and the other backward. So the left motors are set to `CounterClockwise_Positive` and the
right motors to `Clockwise_Positive`, and a positive voltage means forward on both sides.

**Meters.** Each position and speed is multiplied by `METERS_PER_MOTOR_ROTATION`, the constant you just wrote.

**Heading.** Find the last lines of `updateInputs`:

```java
inputs.headingRadians =
    (inputs.rightPositionMeters - inputs.leftPositionMeters) / DriveConstants.TRACK_WIDTH_METERS;
```

The KitBot has no gyro. The class works the heading out from the wheels: when the right side has rolled farther
than the left, the robot has turned to the left, and the track width says by how much. This is less exact than a
gyro, because wheels slip, and it is only as good as the track width you measured.

Select **Check** to build the project with the new class.
