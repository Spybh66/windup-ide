# Read Robot.java

`Robot.java` is where the program starts. It has more in it than the one you wrote in the Java lessons.

```java
public class Robot extends LoggedRobot {
```

`extends LoggedRobot` means "start from the class `LoggedRobot` and add to it". `LoggedRobot` already knows how to
run a loop 50 times each second and how to keep a record of what the robot does.

The `Robot()` block runs once, when the robot turns on. The three lines that start with `Logger` switch on
**logging**: from then on, the robot writes down what it reads and what it does, so you can look at it later.

Two more lines are there for the handed-out drive code:

- `AutoLogOutputManager.addPackage("frc");` lets the logging library record values from the `frc` folder too.
- `BatteryModel.setSimulatedBatteryLoadedVoltage();` in `robotPeriodic` works out the simulated battery's
  voltage from the current the motors draw.

Leave both as they are.

The project still has two files from the template, `ExampleAuto.java` and `ExampleTeleop.java`. They are empty.
Leave them alone too.
