package first.robot;

import first.robot.commands.DriveCommands;
import first.robot.subsystems.fuel.Fuel;
import first.robot.subsystems.fuel.FuelConstants;
import frc.robot.GlobalPoseEstimator;
import frc.robot.subsystems.drive.Drive;
import frc.robot.subsystems.drive.DriveConstants;
import org.wpilib.command3.button.CommandGamepad;
import org.wpilib.math.geometry.Pose2d;

/** Builds the mechanisms and says which control runs which command. */
public class RobotContainer {
  // The swerve drive is the team's own drive code. It is handed to you: you command it, you do not edit it.
  private final Drive drive = DriveConstants.get();
  private final Fuel fuel = FuelConstants.get();

  private final CommandGamepad driver = new CommandGamepad(Constants.DRIVER_PORT);

  public RobotContainer() {
    // The drive measures how far it moves. It has to be told where it starts.
    GlobalPoseEstimator.getInstance().resetPose(new Pose2d());
    configureBindings();
  }

  private void configureBindings() {
    // Pushing a stick forward or to the left gives a negative number, so all three are flipped
    drive.setDefaultCommand(
        DriveCommands.fieldRelativeDrive(
            drive, () -> -driver.getLeftY(), () -> -driver.getLeftX(), () -> -driver.getRightX()));

    driver.leftBumper().whileTrue(fuel.intake());
    driver.rightBumper().whileTrue(fuel.launch());
    driver.faceDown().whileTrue(fuel.eject());
  }
}
