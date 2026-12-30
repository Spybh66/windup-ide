package first.robot;

import org.wpilib.driverstation.RobotState;
import org.wpilib.math.geometry.Pose2d;
import org.wpilib.math.geometry.Rotation2d;
import org.wpilib.telemetry.Telemetry;

/**
 * A pretend floor for the robot to drive on.
 *
 * <p>A real robot moves because its wheels push on the carpet. The simulation has no carpet, so this
 * class does the arithmetic instead: from the power on the left and right wheels it works out where
 * the robot would be, and reports that place so it can be drawn on a field.
 *
 * <p>You do not need to understand this file to use it. Come back to it after the lessons on
 * arithmetic and methods: there is nothing in it you have not seen.
 */
public class FieldSim {
  // How fast the robot goes at full power, in meters per second
  static final double TOP_SPEED = 3.0;
  // How far apart the left and right wheels are, in meters
  static final double WHEEL_SPACING = 0.6;
  // How long one robot loop lasts, in seconds
  static final double LOOP_TIME = 0.02;
  // The size of the field, in meters
  static final double FIELD_LENGTH = 16.5;
  static final double FIELD_WIDTH = 8.0;

  // Where the robot is. x runs along the field and y across it. The heading is in radians.
  double x = 2.0;
  double y = 4.0;
  double heading = 0.0;

  /** Moves the robot by one loop's worth of driving. Call this once on every loop. */
  public void update(double leftThrottle, double rightThrottle) {
    if (RobotState.isEnabled()) {
      double leftSpeed = limit(leftThrottle, -1, 1) * TOP_SPEED;
      double rightSpeed = limit(rightThrottle, -1, 1) * TOP_SPEED;

      // Both sides together move the robot. The difference between them turns it.
      double speed = (leftSpeed + rightSpeed) / 2;
      double turnRate = (rightSpeed - leftSpeed) / WHEEL_SPACING;

      heading = heading + turnRate * LOOP_TIME;
      x = limit(x + speed * Math.cos(heading) * LOOP_TIME, 0, FIELD_LENGTH);
      y = limit(y + speed * Math.sin(heading) * LOOP_TIME, 0, FIELD_WIDTH);
    }

    Telemetry.log("Robot/X", x);
    Telemetry.log("Robot/Y", y);
    Telemetry.log("Robot/Pose", new Pose2d(x, y, new Rotation2d(heading)));
  }

  /** Puts the robot back where it started. */
  public void reset() {
    x = 2.0;
    y = 4.0;
    heading = 0.0;
  }

  public double getX() {
    return x;
  }

  static double limit(double value, double low, double high) {
    return Math.max(low, Math.min(high, value));
  }
}
