package first.robot;

import org.wpilib.framework.RobotBase;

/** Settings that belong to the whole robot and not to one mechanism. */
public final class Constants {
  private Constants() {}

  /** Where the code is running: on a real robot, or in the simulator. */
  public enum Mode {
    REAL,
    SIM
  }

  public static final Mode CURRENT_MODE = RobotBase.isReal() ? Mode.REAL : Mode.SIM;

  /** The robot code runs 50 times a second, so one loop takes 0.02 seconds. */
  public static final double LOOP_PERIOD_SECONDS = 0.02;

  /** The driver's controller is plugged into port 0 of the Driver Station. */
  public static final int DRIVER_PORT = 0;

  /** Full stick gives this share of the robot's top speed. Lower numbers make the robot gentler to drive. */
  public static final double DRIVE_SCALING = 0.5;

  /** Full stick gives this share of the robot's top turning speed. */
  public static final double TURN_SCALING = 0.5;
}
