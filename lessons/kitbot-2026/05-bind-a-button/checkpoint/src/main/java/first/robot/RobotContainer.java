package first.robot;

import frc.robot.subsystems.drive.Drive;
import frc.robot.subsystems.drive.DriveConstants;

/** Builds the mechanisms and says which control runs which command. */
public class RobotContainer {
  // The swerve drive is the team's own drive code. It is handed to you: you command it, you do not edit it.
  private final Drive drive = DriveConstants.get();

  public RobotContainer() {
    configureBindings();
  }

  private void configureBindings() {}
}
