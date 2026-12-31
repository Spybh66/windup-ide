package first.robot;

import frc.lib.util.Device;

/**
 * The CAN ID of every fuel motor. Each ID is set on the device itself and must match here.
 *
 * <p>The swerve drive uses IDs 1 to 14 (two motors and an encoder for each of the four modules, and the
 * gyro). Those are listed with the rest of the drive's settings in TunerConstants.
 */
public final class Ports {
  private Ports() {}

  public static final Device.CAN LAUNCHER = new Device.CAN(15, Device.ONBOARD_CAN_BUS);
  public static final Device.CAN FEEDER = new Device.CAN(16, Device.ONBOARD_CAN_BUS);

  /** The digital input the hopper sensor is plugged into. Digital inputs count from 0 and are not CAN IDs. */
  public static final int HOPPER_SENSOR = 0;
}
