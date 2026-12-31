package first.robot;

/**
 * The CAN ID of every fuel motor. Each ID is set on the device itself and must match here.
 *
 * <p>The swerve drive uses IDs 1 to 14 (two motors and an encoder for each of the four modules, and the
 * gyro). Those are listed with the rest of the drive's settings in TunerConstants.
 */
public final class Ports {
  private Ports() {}

  public static final int LAUNCHER = 15;
  public static final int FEEDER = 16;
}
