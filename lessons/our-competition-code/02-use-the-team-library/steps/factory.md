# One method that builds a roller

Both rollers are a Kraken X60 motor with a wheel on it. They differ in name, port, direction, gearing and weight. So one
method can build both, with those five as parameters.

Add this at the end of the `FuelConstants` class, before the last `}`:

```java
/**
 * Builds one roller with a Kraken X60 motor.
 *
 * @param gearing how many turns of the motor make one turn of the roller
 * @param inertia how hard the roller is to spin up, in kilogram square meters. Only the simulator uses it
 */
private static FlywheelActuator<TalonFXConfiguration> roller(
    String name, Device.CAN port, InvertedValue direction, double gearing, double inertia) {
  TalonFXConfiguration config = new TalonFXConfiguration();
  // The simulated motors are not mounted at all, so only the real ones need a direction
  if (Constants.CURRENT_MODE == Constants.Mode.REAL) {
    config.MotorOutput.Inverted = direction;
  }
  config.MotorOutput.NeutralMode = NeutralModeValue.Coast;
  config.CurrentLimits.StatorCurrentLimit = 60.0;
  config.CurrentLimits.StatorCurrentLimitEnable = true;
  config.Feedback.SensorToMechanismRatio = gearing;
  config.Slot0 = Slot0Configs.from(LAUNCHER_PID.toSlotConfigs());

  DCMotor motor = DCMotor.getKrakenX60Foc(1);
  return switch (Constants.CURRENT_MODE) {
    case REAL -> new FlywheelActuatorReal<>(name, new MotorIOTalonFX(name, motor, config, port));
    case SIM ->
        new FlywheelActuatorSim<>(
            name,
            new MotorIOTalonFXSim(name, MotorType.KrakenX60, motor, config, port),
            motor,
            gearing,
            1,
            KilogramSquareMeters.of(inertia),
            RotationsPerSecond.of(LAUNCHER_TOLERANCE_ROTATIONS_PER_SECOND));
  };
}
```

Read it from the top:

- `TalonFXConfiguration` is a page of settings for the motor. You filled in the same ones in `RollerIOTalonFX`. The
  gearing is a setting too, so every speed is the roller's and not the motor's.
- `Slot0` is where the motor keeps the gains.
- `REAL` gives the library a motor. `SIM` gives it a simulated motor and what the simulator needs to know: the
  gearing, that there is 1 motor, how heavy the roller is, and how close counts as at speed.

The type it returns is a [`FlywheelActuator`][flywheel]. An **actuator** is a motor and what it turns. The library has
one for things that spin and one for things that swing. `<TalonFXConfiguration>` says which kind of settings its motor
takes.

Compare it with Perry's `TowerConstants.java`. The parts are the same.

```links
flywheel: code src/main/java/frc/lib/actuators/flywheel/FlywheelActuator.java public abstract class FlywheelActuator
```
