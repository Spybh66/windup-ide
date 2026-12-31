# How the drive chooses

The drive has its own switch between real and simulated. Open `DriveConstants.java` from the handed-out code and
find `get`, the method your `RobotContainer` has called since the first lesson.

It is a `switch` on `RobotConfig.CURRENT_MODE`. `RobotConfig` is the handed-out code's own settings file, and its
`CURRENT_MODE` is worked out from `RobotBase.isReal()`, exactly as yours is. It has three modes:

- [`REAL`][real] builds each module with `modules.real(...)`, from the entry for that module in `TunerConstants`. It
  also builds a `GyroIOPigeon2`, the real gyro, and a thread that reads the sensors faster than the robot's loop.
- [`SIM`][sim] builds each module with `modules.sim(...)`. The same motor objects are made, and simulated physics is
  fed to them. For the gyro it uses `new GyroIO() {}`, the same do-nothing trick as your stand-in rollers, and
  the heading is worked out from the wheels.
- [`REPLAY`][replay] builds modules that do nothing. It is for running a saved log back through the code, which is how
  teams study a match afterward.

It is the plan you followed for the fuel mechanism: one interface for each kind of hardware, a real class and a
simulated class behind it, and one method that chooses. `Drive.java` cannot tell which it was given.

Before real motors are powered, check the CAN IDs, the inverted motors and the current limits with a mentor,
with the wheels off the ground. The **Robot Map** section of the Explorer lists every CAN ID in your code under
**Ports in use**, to compare with the IDs set on the devices. Code that is safe in a simulator can break a
mechanism or hurt someone on a real robot.

```links
real: code src/main/java/frc/robot/subsystems/drive/DriveConstants.java case REAL ->
sim: code src/main/java/frc/robot/subsystems/drive/DriveConstants.java case SIM ->
replay: code src/main/java/frc/robot/subsystems/drive/DriveConstants.java case REPLAY ->
```
