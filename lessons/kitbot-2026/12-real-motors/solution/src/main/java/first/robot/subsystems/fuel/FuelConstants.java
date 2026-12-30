package first.robot.subsystems.fuel;

import first.robot.Constants;
import first.robot.Ports;

/** The numbers that describe the fuel mechanism, and the method that builds it. */
public final class FuelConstants {
  private FuelConstants() {}

  public static final String NAME = "Fuel";

  // Volts for each job. The launcher roller also drives the intake rollers, so one motor does both.
  public static final double INTAKE_LAUNCHER_VOLTS = 10.0;
  public static final double INTAKE_FEEDER_VOLTS = -12.0;
  public static final double LAUNCH_LAUNCHER_VOLTS = 10.6;
  public static final double LAUNCH_FEEDER_VOLTS = 9.0;

  /** While the launcher gets up to speed, the feeder turns backward to hold the fuel away from it. */
  public static final double SPIN_UP_FEEDER_VOLTS = -6.0;

  public static final double SPIN_UP_SECONDS = 1.0;

  /** Builds the fuel mechanism with the hardware that fits where the code is running. */
  public static Fuel get() {
    return switch (Constants.CURRENT_MODE) {
      case SIM -> new Fuel(new RollerIOSim(1.0, 0.004), new RollerIOSim(8.4, 0.001));
      // The launcher motor is mounted facing the other way, so it is inverted
      case REAL -> new Fuel(new RollerIOTalonFX(Ports.LAUNCHER, true, 1.0), new RollerIOTalonFX(Ports.FEEDER, false, 8.4));
    };
  }
}
