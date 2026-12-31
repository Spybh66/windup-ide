package first.robot.subsystems.fuel;

import first.robot.Constants;
import first.robot.Ports;
import frc.lib.util.LoggedTunableNumber;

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

  /** Volts for each rotation per second: 12 volts turn this motor at about 89, and 12 / 89 is 0.135. */
  public static final LoggedTunableNumber LAUNCHER_KV = new LoggedTunableNumber("Launcher/KV", 0.135);

  /** Extra volts for each rotation per second the launcher is too slow. */
  public static final LoggedTunableNumber LAUNCHER_KP = new LoggedTunableNumber("Launcher/KP", 0.4);

  /** How close to its speed the launcher must be before it is fed. */
  public static final double LAUNCHER_TOLERANCE_ROTATIONS_PER_SECOND = 3.0;

  /** With fuel in the hopper the launcher keeps turning at this speed, so a launch starts sooner. */
  public static final double READY_ROTATIONS_PER_SECOND = 35.0;

  /** Builds the fuel mechanism with the hardware that fits where the code is running. */
  public static Fuel get() {
    HopperSensorIO hopperSensor = new HopperSensorIODigital(Ports.HOPPER_SENSOR);

    return switch (Constants.CURRENT_MODE) {
      case SIM -> new Fuel(new RollerIOSim(1.0, 0.004), new RollerIOSim(8.4, 0.001), hopperSensor);
      // The launcher motor is mounted facing the other way, so it is inverted
      case REAL ->
          new Fuel(
              new RollerIOTalonFX(Ports.LAUNCHER, true, 1.0),
              new RollerIOTalonFX(Ports.FEEDER, false, 8.4),
              hopperSensor);
    };
  }
}
