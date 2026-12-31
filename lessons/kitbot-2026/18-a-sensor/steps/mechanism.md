# Give it to the mechanism

The fuel mechanism needs to be handed the sensor, and to read it every loop, as it does with the rollers.

In `Fuel.java`, add a variable for the sensor next to those of the rollers:

```java
private final HopperSensorIO hopperSensor;
```

Add a variable for its inputs next to the other inputs. `HopperInputsAutoLogged` is made for you by the build,
from the `@AutoLog` line in the interface.

```java
private final HopperInputsAutoLogged hopperInputs = new HopperInputsAutoLogged();
```

The constructor takes a third value. Change its first lines to:

```java
public Fuel(RollerIO launcher, RollerIO feeder, HopperSensorIO hopperSensor) {
  this.launcher = launcher;
  this.feeder = feeder;
  this.hopperSensor = hopperSensor;
```

In [`periodic`][periodic], add the first line under the two `updateInputs` lines and the second under the two
`processInputs` lines:

```java
hopperSensor.updateInputs(hopperInputs);
```

```java
Logger.processInputs(FuelConstants.NAME + "/Hopper", hopperInputs);
```

In `FuelConstants.java`, add `import first.robot.Ports;` under the `Constants` import, and change [`get`][get] to:

```java
/** Builds the fuel mechanism with the hardware that fits where the code is running. */
public static Fuel get() {
  HopperSensorIO hopperSensor = new HopperSensorIODigital(Ports.HOPPER_SENSOR);

  return switch (Constants.CURRENT_MODE) {
    case SIM -> new Fuel(new RollerIOSim(1.0, 0.004), new RollerIOSim(8.4, 0.001), hopperSensor);
    // The real motors are added in a later lesson. Until then a real robot gets rollers that do nothing.
    case REAL -> new Fuel(new RollerIO() {}, new RollerIO() {}, hopperSensor);
  };
}
```

The build fails until both files are done. Both `new Fuel(...)` calls need `hopperSensor`.

To see what you connected, open the **Robot Map** section of the Explorer. It lists the hopper sensor with your fuel
mechanism, and its port under **Ports in use**.

Select **Check**.

```links
periodic: code src/main/java/first/robot/subsystems/fuel/Fuel.java private void periodic() {
get: code src/main/java/first/robot/subsystems/fuel/FuelConstants.java public static Fuel get() {
```
