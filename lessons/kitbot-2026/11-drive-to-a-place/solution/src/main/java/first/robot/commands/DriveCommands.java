package first.robot.commands;

import first.robot.Constants;
import frc.robot.GlobalPoseEstimator;
import frc.robot.subsystems.drive.Drive;
import java.util.function.DoubleSupplier;
import org.wpilib.command3.Command;
import org.wpilib.math.geometry.Pose2d;
import org.wpilib.math.kinematics.ChassisVelocities;
import org.wpilib.math.util.MathUtil;

/**
 * The commands that move the swerve drive. The drive itself is handed to you. These commands tell it how
 * fast to go: forward, to the left, and turning, all at once.
 */
public final class DriveCommands {
  private DriveCommands() {}

  /** A stick that is let go does not sit at exactly zero. Anything smaller than this counts as zero. */
  public static final double STICK_DEADBAND = 0.1;

  public static final double MAX_DRIVE_METERS_PER_SECOND = 2.0;

  /**
   * Drives with the sticks, measured from the robot: forward is the way the robot's front points.
   *
   * @param forward -1 to 1, positive drives forward
   * @param left -1 to 1, positive slides to the left
   * @param turn -1 to 1, positive turns counterclockwise
   */
  public static Command joystickDrive(Drive drive, DoubleSupplier forward, DoubleSupplier left, DoubleSupplier turn) {
    return drive
        .run(
            c -> {
              while (true) {
                // The fastest the driver may go: a share of what the drive can do
                double topSpeed = drive.getMaxLinearSpeedMetersPerSec() * Constants.DRIVE_SCALING;
                double topTurn = drive.getMaxAngularSpeedRadPerSec() * Constants.TURN_SCALING;

                // A stick gives -1 to 1. Multiplying by the top speed turns it into a speed.
                double forwardSpeed = forward.getAsDouble() * topSpeed;
                double leftSpeed = left.getAsDouble() * topSpeed;
                double turnSpeed = turn.getAsDouble() * topTurn;

                drive.runVelocity(new ChassisVelocities(forwardSpeed, leftSpeed, turnSpeed));
                c.yield();
              }
            })
        .whenCanceled(drive::stop)
        .named("Joystick Drive");
  }

  /**
   * Drives with the sticks, measured from the field: forward is always away from the driver, whichever way
   * the robot is facing.
   */
  public static Command fieldRelativeDrive(
      Drive drive, DoubleSupplier forward, DoubleSupplier left, DoubleSupplier turn) {
    return drive
        .run(
            c -> {
              while (true) {
                double topSpeed = drive.getMaxLinearSpeedMetersPerSec() * Constants.DRIVE_SCALING;
                double topTurn = drive.getMaxAngularSpeedRadPerSec() * Constants.TURN_SCALING;

                // A stick that is let go may still read a little off zero, so small values are ignored
                double forwardSpeed = MathUtil.applyDeadband(forward.getAsDouble(), STICK_DEADBAND) * topSpeed;
                double leftSpeed = MathUtil.applyDeadband(left.getAsDouble(), STICK_DEADBAND) * topSpeed;
                double turnSpeed = MathUtil.applyDeadband(turn.getAsDouble(), STICK_DEADBAND) * topTurn;

                // These speeds are measured from the field. The drive wants them measured from the robot,
                // so they are turned by the way the robot is facing.
                Pose2d pose = GlobalPoseEstimator.getInstance().getEstimatedPose();
                ChassisVelocities fieldSpeeds = new ChassisVelocities(forwardSpeed, leftSpeed, turnSpeed);

                drive.runVelocity(fieldSpeeds.toRobotRelative(pose.getRotation()));
                c.yield();
              }
            })
        .whenCanceled(drive::stop)
        .named("Field Relative Drive");
  }

  /** Drives down the field until the robot has passed the target, then stops. */
  public static Command driveToPose(Drive drive, Pose2d target) {
    return drive
        .run(
            c -> {
              while (true) {
                Pose2d pose = GlobalPoseEstimator.getInstance().getEstimatedPose();

                // How far there is still to go, in meters along the field
                double xError = target.getX() - pose.getX();
                if (xError < 0.0) {
                  break;
                }

                ChassisVelocities fieldSpeeds = new ChassisVelocities(MAX_DRIVE_METERS_PER_SECOND, 0.0, 0.0);
                drive.runVelocity(fieldSpeeds.toRobotRelative(pose.getRotation()));
                c.yield();
              }
              drive.stop();
            })
        .whenCanceled(drive::stop)
        .named("Drive To Pose");
  }
}
