package first.robot;

import first.robot.subsystems.drive.Drive;
import first.robot.subsystems.drive.DriveConstants;
import first.robot.subsystems.fuel.Fuel;
import first.robot.subsystems.fuel.FuelConstants;
import org.wpilib.command3.button.CommandGamepad;

/** Builds the mechanisms and says which control runs which command. */
public class RobotContainer {
  private final Drive drive = DriveConstants.get();
  private final Fuel fuel = FuelConstants.get();

  private final CommandGamepad driver = new CommandGamepad(Constants.DRIVER_PORT);

  public RobotContainer() {
    configureBindings();
  }

  private void configureBindings() {
    // Pushing a stick forward gives a negative number, so both sticks are flipped
    drive.setDefaultCommand(
        drive.arcade(
            () -> -driver.getLeftY() * DriveConstants.DRIVE_SCALING,
            () -> -driver.getRightX() * DriveConstants.TURN_SCALING));

    driver.leftBumper().whileTrue(fuel.intake());
    driver.rightBumper().whileTrue(fuel.launch());
    driver.faceDown().whileTrue(fuel.eject());
  }
}
