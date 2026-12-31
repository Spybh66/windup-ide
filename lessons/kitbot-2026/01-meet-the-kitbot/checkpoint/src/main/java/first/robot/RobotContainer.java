package first.robot;

import frc.robot.GlobalPoseEstimator;
import frc.robot.subsystems.drive.Drive;
import frc.robot.subsystems.drive.DriveConstants;
import org.wpilib.math.geometry.Pose2d;

/** Builds the mechanisms and says which control runs which command. */
public class RobotContainer {
  // The swerve drive is the team's own drive code. It is handed to you: you command it, you do not edit it.
  private final Drive drive = DriveConstants.get();

  public RobotContainer() {
    // The drive measures how far it moves. It has to be told where it starts.
    GlobalPoseEstimator.getInstance().resetPose(new Pose2d());
    configureBindings();
  }

  private void configureBindings() {}
}
