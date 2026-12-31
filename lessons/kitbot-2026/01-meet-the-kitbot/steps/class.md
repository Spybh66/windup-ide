# Read Robot.java

`Robot.java` is where the program starts. It has more in it than the one you wrote in the Java lessons.

```java
public class Robot extends LoggedRobot {
```

`extends LoggedRobot` means "start from the class `LoggedRobot` and add to it". `LoggedRobot` already knows how to
run a loop 50 times each second and how to keep a record of what the robot does.

The [`Robot()` block][constructor] runs once, when the robot turns on. The
[three lines that start with `Logger`][logger] switch on **logging**: from then on, the robot writes down what it
reads and what it does, so you can look at it later.

Two more lines are there for the handed-out drive code:

- [`AutoLogOutputManager.addPackage("frc");`][package] lets the logging library record values from the `frc` folder
  too.
- [`BatteryModel.setSimulatedBatteryLoadedVoltage();`][battery] in `robotPeriodic` works out the simulated battery's
  voltage from the current the motors draw. The Driver Station panel shows that voltage
  while a simulation runs.

Leave both as they are.

The project still has two files from the template, `ExampleAuto.java` and `ExampleTeleop.java`. They are empty.
Leave them alone too.

```links
constructor: code src/main/java/first/robot/Robot.java public Robot() {
logger: code src/main/java/first/robot/Robot.java Logger.recordMetadata("Robot", "KitBot 2026"); Logger.addDataReceiver(new NT4Publisher()); Logger.start();
package: code src/main/java/first/robot/Robot.java AutoLogOutputManager.addPackage("frc");
battery: code src/main/java/first/robot/Robot.java BatteryModel.setSimulatedBatteryLoadedVoltage();
```
