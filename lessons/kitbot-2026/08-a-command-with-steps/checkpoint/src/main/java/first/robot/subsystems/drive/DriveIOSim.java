package first.robot.subsystems.drive;

import first.robot.Constants;
import org.wpilib.driverstation.RobotState;
import org.wpilib.simulation.DifferentialDrivetrainSim;
import org.wpilib.simulation.DifferentialDrivetrainSim.KitbotGearing;
import org.wpilib.simulation.DifferentialDrivetrainSim.KitbotMotor;
import org.wpilib.simulation.DifferentialDrivetrainSim.KitbotWheelSize;

/** A simulated KitBot drivetrain: two CIM motors a side, 8.45:1 gearboxes and 6 inch wheels. */
public class DriveIOSim implements DriveIO {
  private final DifferentialDrivetrainSim sim =
      DifferentialDrivetrainSim.createKitbotSim(
          KitbotMotor.DUAL_CIM_PER_SIDE, KitbotGearing.RATIO_8P45, KitbotWheelSize.SIX_INCH, null);

  private double leftVolts = 0.0;
  private double rightVolts = 0.0;

  @Override
  public void updateInputs(DriveInputs inputs) {
    // A disabled robot gets no power, whatever the code last asked for
    if (!RobotState.isEnabled()) {
      leftVolts = 0.0;
      rightVolts = 0.0;
    }
    sim.setInputs(leftVolts, rightVolts);
    sim.update(Constants.LOOP_PERIOD_SECONDS);

    inputs.leftPositionMeters = sim.getLeftPosition();
    inputs.rightPositionMeters = sim.getRightPosition();
    inputs.leftVelocityMetersPerSecond = sim.getLeftVelocity();
    inputs.rightVelocityMetersPerSecond = sim.getRightVelocity();
    inputs.leftVolts = leftVolts;
    inputs.rightVolts = rightVolts;
    inputs.headingRadians = sim.getHeading().getRadians();
  }

  @Override
  public void setVolts(double leftVolts, double rightVolts) {
    this.leftVolts = Math.clamp(leftVolts, -12.0, 12.0);
    this.rightVolts = Math.clamp(rightVolts, -12.0, 12.0);
  }
}
