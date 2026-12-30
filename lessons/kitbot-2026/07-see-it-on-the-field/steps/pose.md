# Log an output

The logging library keeps two kinds of values apart:

- **Inputs** come from the hardware: positions, speeds, volts. `Logger.processInputs` logs them, and both of your
  mechanisms already do that.
- **Outputs** are what your code works out from the inputs. The pose is one. Nothing logs an output unless you
  ask.

In `periodic` in `Drive.java`, add this line after the `odometry.update` line:

```java
Logger.recordOutput(DriveConstants.NAME + "/Pose", odometry.getPose());
```

`Logger.recordOutput` takes a name and a value.

The name is a piece of text. Text in Java is written in double quotes and has the type `String`. A `+` between
two pieces of text joins them, so `DriveConstants.NAME + "/Pose"` is `"Drive/Pose"`.

The value is `odometry.getPose()`: the pose as the odometry object knows it at this moment.
