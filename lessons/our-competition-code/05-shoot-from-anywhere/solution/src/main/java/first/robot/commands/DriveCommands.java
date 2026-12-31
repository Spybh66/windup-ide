package first.robot.commands;

import first.robot.Constants;
import first.robot.FieldConstants;
import frc.robot.GlobalPoseEstimator;
import frc.robot.subsystems.drive.Drive;
import java.util.function.DoubleSupplier;
import org.littletonrobotics.junction.Logger;
import org.wpilib.command3.Command;
import org.wpilib.math.geometry.Pose2d;
import org.wpilib.math.geometry.Rotation2d;
import org.wpilib.math.geometry.Translation2d;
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

  // Driving to a pose: the farther away the robot is, the faster it goes, up to a limit
  public static final double DRIVE_KP = 2.5;
  public static final double TURN_KP = 4.0;
  public static final double MAX_DRIVE_METERS_PER_SECOND = 2.0;
  public static final double MAX_TURN_RADIANS_PER_SECOND = 3.0;

  /** How close counts as there. */
  public static final double POSITION_TOLERANCE_METERS = 0.05;

  public static final double HEADING_TOLERANCE_RADIANS = Math.toRadians(3.0);

  /** How close to the goal's direction the front must point before a shot. */
  public static final double AIM_TOLERANCE_RADIANS = Math.toRadians(3.0);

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

  /** Drives to a place on the field and turns to face the target's direction, then stops. */
  public static Command driveToPose(Drive drive, Pose2d target) {
    return drive
        .run(
            c -> {
              while (true) {
                Pose2d pose = GlobalPoseEstimator.getInstance().getEstimatedPose();

                // How far there is still to go, in meters along the field and in radians of turning
                double xError = target.getX() - pose.getX();
                double yError = target.getY() - pose.getY();
                double headingError = target.getRotation().minus(pose.getRotation()).getRadians();

                boolean atPosition = Math.hypot(xError, yError) < POSITION_TOLERANCE_METERS;
                boolean atHeading = Math.abs(headingError) < HEADING_TOLERANCE_RADIANS;
                if (atPosition && atHeading) {
                  break;
                }

                // Proportional control: the speed is the error times a number, held under a top speed
                double xSpeed = Math.clamp(xError * DRIVE_KP, -MAX_DRIVE_METERS_PER_SECOND, MAX_DRIVE_METERS_PER_SECOND);
                double ySpeed = Math.clamp(yError * DRIVE_KP, -MAX_DRIVE_METERS_PER_SECOND, MAX_DRIVE_METERS_PER_SECOND);
                double turnSpeed =
                    Math.clamp(headingError * TURN_KP, -MAX_TURN_RADIANS_PER_SECOND, MAX_TURN_RADIANS_PER_SECOND);

                ChassisVelocities fieldSpeeds = new ChassisVelocities(xSpeed, ySpeed, turnSpeed);
                drive.runVelocity(fieldSpeeds.toRobotRelative(pose.getRotation()));
                c.yield();
              }
              drive.stop();
            })
        .whenCanceled(drive::stop)
        .named("Drive To Pose");
  }

  /** Stops and turns the wheels into an X, so the robot is hard to push. Runs until it is cancelled. */
  public static Command stopWithX(Drive drive) {
    return drive
        .run(
            c -> {
              drive.stopWithX();
              c.park();
            })
        .named("Stop With X");
  }

  /** Drives with the left stick, measured from the field, while the robot turns by itself to face the goal. */
  public static Command aimAtGoal(Drive drive, DoubleSupplier forward, DoubleSupplier left) {
    return drive
        .run(
            c -> {
              while (true) {
                double topSpeed = drive.getMaxLinearSpeedMetersPerSec() * Constants.DRIVE_SCALING;
                double forwardSpeed = MathUtil.applyDeadband(forward.getAsDouble(), STICK_DEADBAND) * topSpeed;
                double leftSpeed = MathUtil.applyDeadband(left.getAsDouble(), STICK_DEADBAND) * topSpeed;

                // Proportional control turns the robot. The driver has no part in it.
                Pose2d pose = GlobalPoseEstimator.getInstance().getEstimatedPose();
                double headingError = goalHeadingError();
                double turnSpeed =
                    Math.clamp(headingError * TURN_KP, -MAX_TURN_RADIANS_PER_SECOND, MAX_TURN_RADIANS_PER_SECOND);
                Logger.recordOutput("Aim/HeadingErrorDegrees", Math.toDegrees(headingError));

                ChassisVelocities fieldSpeeds = new ChassisVelocities(forwardSpeed, leftSpeed, turnSpeed);
                drive.runVelocity(fieldSpeeds.toRobotRelative(pose.getRotation()));
                c.yield();
              }
            })
        .whenCanceled(drive::stop)
        .named("Aim At Goal");
  }

  /** How far the robot has to turn to face the goal, in radians. */
  private static double goalHeadingError() {
    // The arrow from the robot to the goal, and the heading that points along it
    Pose2d pose = GlobalPoseEstimator.getInstance().getEstimatedPose();
    Translation2d toGoal = FieldConstants.goal().minus(pose.getTranslation());
    Rotation2d goalHeading = new Rotation2d(Math.atan2(toGoal.getY(), toGoal.getX()));
    return goalHeading.minus(pose.getRotation()).getRadians();
  }

  /** True while the robot's front points at the goal. */
  public static boolean facingGoal() {
    return Math.abs(goalHeadingError()) < AIM_TOLERANCE_RADIANS;
  }
}
