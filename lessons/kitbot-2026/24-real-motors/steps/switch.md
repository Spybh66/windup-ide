# The place that chooses

Open `Constants.java`. This line came with the project:

```java
public static final Mode CURRENT_MODE = RobotBase.isReal() ? Mode.REAL : Mode.SIM;
```

`RobotBase.isReal()` is a question the robot library answers: true on a robot, false in a simulator. Read
`question ? a : b` as "if the question is true, the value is `a`, otherwise it is `b`". So `CURRENT_MODE` is
`Mode.REAL` on a robot and `Mode.SIM` here.

Select the second **Show the file** button to open `FuelConstants.java`, and look at [`get`][get]:

```java
public static Fuel get() {
  HopperSensorIO hopperSensor = new HopperSensorIODigital(Ports.HOPPER_SENSOR);

  return switch (Constants.CURRENT_MODE) {
    case SIM -> new Fuel(new RollerIOSim(1.0, 0.004), new RollerIOSim(8.4, 0.001), hopperSensor);
    // The real motors are added in a later lesson. Until then a real robot gets rollers that do nothing.
    case REAL -> new Fuel(new RollerIO() {}, new RollerIO() {}, hopperSensor);
  };
}
```

The `switch` picks one line by the mode. In the simulator the `SIM` line runs, and the mechanism gets two
simulated rollers. This is the only place in your code that names `RollerIOSim`.

The hopper sensor is made above the `switch`, because its one class works in both places.

`new RollerIO() {}` makes an object straight from the interface, with nothing added. Both of the interface's
methods have an empty `default` block, so this roller does nothing. It is a stand-in, and this lesson replaces it.

```links
get: code src/main/java/first/robot/subsystems/fuel/FuelConstants.java public static Fuel get() {
```
