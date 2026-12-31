package first.robot;

import org.wpilib.drivers.motor.PWMSparkMax;
import org.wpilib.driverstation.Gamepad;
import org.wpilib.framework.TimedRobot;
import org.wpilib.telemetry.Telemetry;

/** Runs the intake with the left bumper. */
public class Robot extends TimedRobot {
  private final Gamepad driver = new Gamepad(0);
  private final PWMSparkMax intakeMotor = new PWMSparkMax(2);
  private double throttle = 0.0;

  @Override
  public void teleopPeriodic() {
    if (driver.getLeftBumperButton()) {
      throttle = 0.6;
    } else {
      throttle = 0.0;
    }
    intakeMotor.setThrottle(throttle);
    Telemetry.log("Intake/Throttle", throttle);
  }
}
