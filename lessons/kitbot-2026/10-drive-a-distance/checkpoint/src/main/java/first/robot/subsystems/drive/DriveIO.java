package first.robot.subsystems.drive;

import org.littletonrobotics.junction.AutoLog;

/** What the drive needs from its hardware. The simulator and the real motors each provide a version. */
public interface DriveIO {
  /** Everything the hardware reports, read once per loop and logged. */
  @AutoLog
  class DriveInputs {
    public double leftPositionMeters = 0.0;
    public double rightPositionMeters = 0.0;
    public double leftVelocityMetersPerSecond = 0.0;
    public double rightVelocityMetersPerSecond = 0.0;
    public double leftVolts = 0.0;
    public double rightVolts = 0.0;
    public double headingRadians = 0.0;
  }

  /** Fills in the inputs with what the hardware reports now. */
  default void updateInputs(DriveInputs inputs) {}

  /** Sends a voltage to each side. 12 is full power forward and -12 is full power backward. */
  default void setVolts(double leftVolts, double rightVolts) {}
}
