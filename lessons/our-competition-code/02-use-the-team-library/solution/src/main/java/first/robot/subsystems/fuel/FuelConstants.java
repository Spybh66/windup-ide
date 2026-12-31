package first.robot.subsystems.fuel;

import static org.wpilib.units.Units.KilogramSquareMeters;
import static org.wpilib.units.Units.RotationsPerSecond;

import com.ctre.phoenix6.configs.Slot0Configs;
import com.ctre.phoenix6.configs.TalonFXConfiguration;
import com.ctre.phoenix6.signals.InvertedValue;
import com.ctre.phoenix6.signals.NeutralModeValue;
import com.ctre.phoenix6.sim.TalonFXSimState.MotorType;
import first.robot.Constants;
import first.robot.Ports;
import frc.lib.actuators.flywheel.FlywheelActuator;
import frc.lib.actuators.flywheel.FlywheelActuatorReal;
import frc.lib.actuators.flywheel.FlywheelActuatorSim;
import frc.lib.io.motor.MotorIO.PIDSlot;
import frc.lib.io.motor.MotorIOTalonFX;
import frc.lib.io.motor.MotorIOTalonFXSim;
import frc.lib.util.Device;
import frc.lib.util.LoggedTunableNumber;
import frc.lib.util.PID;
import org.wpilib.math.system.DCMotor;

/** The numbers that describe the fuel mechanism, and the method that builds it. */
public final class FuelConstants {
  private FuelConstants() {}

  public static final String NAME = "Fuel";

  // Volts for each job. The launcher roller also drives the intake rollers, so one motor does both.
  public static final double INTAKE_LAUNCHER_VOLTS = 10.0;
  public static final double INTAKE_FEEDER_VOLTS = -12.0;
  public static final double LAUNCH_FEEDER_VOLTS = 9.0;

  /** While the launcher gets up to speed, the feeder turns backward to hold the fuel away from it. */
  public static final double SPIN_UP_FEEDER_VOLTS = -6.0;

  // These can be changed while the robot runs. Find them under Tunables, Tuning, Launcher.
  /** How fast the launcher turns while it launches. */
  public static final LoggedTunableNumber LAUNCHER_ROTATIONS_PER_SECOND =
      new LoggedTunableNumber("Launcher/RotationsPerSecond", 70.0);

  /** The launcher's gains, in amps: 6 for each rotation per second missing, and 0.12 for each one asked for. */
  public static final PID LAUNCHER_PID = new PID(6.0, 0.0, 0.0).withV(0.12);

  /** How close to its speed the launcher must be before it is fed. */
  public static final double LAUNCHER_TOLERANCE_ROTATIONS_PER_SECOND = 3.0;

  /** With fuel in the hopper the launcher keeps turning at this speed, so a launch starts sooner. */
  public static final double READY_ROTATIONS_PER_SECOND = 35.0;

  /** Builds the fuel mechanism with the hardware that fits where the code is running. */
  public static Fuel get() {
    // The launcher motor is mounted facing the other way, so it turns clockwise for a positive voltage
    FlywheelActuator<TalonFXConfiguration> launcher =
        roller(NAME + "/Launcher", Ports.LAUNCHER, InvertedValue.Clockwise_Positive, 1.0, 0.004);
    FlywheelActuator<TalonFXConfiguration> feeder =
        roller(NAME + "/Feeder", Ports.FEEDER, InvertedValue.CounterClockwise_Positive, 8.4, 0.001);

    launcher.enableTunablePID(PIDSlot.SLOT_0, LAUNCHER_PID);
    return new Fuel(launcher, feeder, new HopperSensorIODigital(Ports.HOPPER_SENSOR));
  }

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
}
