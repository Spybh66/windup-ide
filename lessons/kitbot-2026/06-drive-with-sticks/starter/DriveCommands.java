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
}
