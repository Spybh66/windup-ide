package first.robot.subsystems.fuel;

import first.robot.Constants;
import org.wpilib.driverstation.RobotState;
import org.wpilib.math.system.DCMotor;
import org.wpilib.math.system.Models;
import org.wpilib.simulation.FlywheelSim;

/** A simulated roller: one CIM motor turning a shaft of wheels. */
public class RollerIOSim implements RollerIO {
  private final FlywheelSim sim;
  private double volts = 0.0;

  /**
   * @param gearing how many turns of the motor make one turn of the roller
   * @param inertia how hard the roller is to spin up, in kilogram square meters
   */
  public RollerIOSim(double gearing, double inertia) {
    DCMotor motor = DCMotor.getCIM(1);
    sim = new FlywheelSim(Models.angularVelocityFromPhysicalConstants(motor, inertia, gearing), motor);
  }

  @Override
  public void updateInputs(RollerInputs inputs) {
    // A disabled robot gets no power, whatever the code last asked for
    if (!RobotState.isEnabled()) {
      volts = 0.0;
    }
    sim.setInputVoltage(volts);
    sim.update(Constants.LOOP_PERIOD_SECONDS);

    inputs.velocityRotationsPerSecond = sim.getAngularVelocity() / (2.0 * Math.PI);
    inputs.volts = volts;
    inputs.currentAmps = sim.getMotorCurrent();
  }

  @Override
  public void setVolts(double volts) {
    this.volts = Math.clamp(volts, -12.0, 12.0);
  }
}
