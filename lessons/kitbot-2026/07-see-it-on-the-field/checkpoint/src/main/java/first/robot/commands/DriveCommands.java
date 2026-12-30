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
}
