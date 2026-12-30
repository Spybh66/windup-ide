package first.robot.subsystems.drive;

import first.robot.Constants;

/** The numbers that describe the drive, and the method that builds it. */
public final class DriveConstants {
  private DriveConstants() {}

  public static final String NAME = "Drive";

  /** Full stick gives this share of full power. Lower numbers make the robot gentler to drive. */
  public static final double DRIVE_SCALING = 0.7;

  public static final double TURN_SCALING = 0.8;

  /** Builds the drive with the hardware that fits where the code is running. */
  public static Drive get() {
    return switch (Constants.CURRENT_MODE) {
      case SIM -> new Drive(new DriveIOSim());
      // The real motors are added in a later lesson. Until then a real robot gets a drive that does nothing.
      case REAL -> new Drive(new DriveIO() {});
    };
  }
}
