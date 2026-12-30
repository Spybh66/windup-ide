package first.robot;

import org.wpilib.drivers.motor.PWMSparkMax;
import org.wpilib.driverstation.Gamepad;
import org.wpilib.framework.TimedRobot;
import org.wpilib.telemetry.Telemetry;

/** Runs the intake while the left bumper is held. */
public class Robot extends TimedRobot {
  private final Gamepad driver = new Gamepad(0);
  private PWMSparkMax intakeMotor;

  public Robot() {
    PWMSparkMax intakeMotor = new PWMSparkMax(2);
  }

  @Override
  public void teleopPeriodic() {
    double throttle = driver.getLeftBumperButton() ? 0.6 : 0.0;
    intakeMotor.setThrottle(throttle);
    Telemetry.log("Intake/Throttle", throttle);
  }
}
