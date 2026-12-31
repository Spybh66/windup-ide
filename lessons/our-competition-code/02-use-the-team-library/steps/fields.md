# Give Fuel its actuators

Open `Fuel.java` and select **Add the code for me** for the imports. Then change the two rollers:

```java
private final FlywheelActuator<TalonFXConfiguration> launcher;
private final FlywheelActuator<TalonFXConfiguration> feeder;
```

Delete the lines of `launcherInputs` and `feederInputs`. An actuator keeps its own inputs.

The constructor takes the same types:

```java
public Fuel(
    FlywheelActuator<TalonFXConfiguration> launcher,
    FlywheelActuator<TalonFXConfiguration> feeder,
    HopperSensorIO hopperSensor) {
```
