package first.robot;

import static org.wpilib.units.Units.Seconds;

import first.robot.subsystems.drive.Drive;
import first.robot.subsystems.drive.DriveConstants;
import first.robot.subsystems.fuel.Fuel;
import first.robot.subsystems.fuel.FuelConstants;
import org.wpilib.command3.Command;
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

  /** Drives to the launching spot, then launches the fuel the robot starts with. */
  public Command getAutonomousCommand() {
    return Command.noRequirements(
            c -> {
              c.await(drive.arcade(() -> 0.5, () -> 0.0).withTimeout(Seconds.of(1.0)));
              c.await(fuel.launch().withTimeout(Seconds.of(5.0)));
            })
        .named("Drive And Launch");
  }
}
