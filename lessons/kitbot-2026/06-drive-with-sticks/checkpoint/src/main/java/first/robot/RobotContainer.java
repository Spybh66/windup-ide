package first.robot;

import first.robot.subsystems.fuel.Fuel;
import first.robot.subsystems.fuel.FuelConstants;
import org.wpilib.command3.button.CommandGamepad;

/** Builds the mechanisms and says which control runs which command. */
public class RobotContainer {
  private final Fuel fuel = FuelConstants.get();

  private final CommandGamepad driver = new CommandGamepad(Constants.DRIVER_PORT);

  public RobotContainer() {
    configureBindings();
  }

  private void configureBindings() {
    driver.leftBumper().whileTrue(fuel.intake());
    driver.faceDown().whileTrue(fuel.eject());
  }
}
