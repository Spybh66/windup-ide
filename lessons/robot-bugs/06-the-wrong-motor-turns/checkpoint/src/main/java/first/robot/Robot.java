package first.robot;

import org.wpilib.drivers.motor.PWMSparkMax;
import org.wpilib.driverstation.Gamepad;
import org.wpilib.framework.TimedRobot;
import org.wpilib.telemetry.Telemetry;

/** Runs the intake with the left bumper and the launcher with the right bumper. */
public class Robot extends TimedRobot {
  private final Gamepad driver = new Gamepad(0);
  private final PWMSparkMax intakeMotor = new PWMSparkMax(Ports.INTAKE);
  private final PWMSparkMax launcherMotor = new PWMSparkMax(Ports.LAUNCHER);

  @Override
  public void teleopPeriodic() {
    double intake = driver.getLeftBumperButton() ? 0.6 : 0.0;
    double launcher = driver.getRightBumperButton() ? 0.8 : 0.0;
    intakeMotor.setThrottle(intake);
    launcherMotor.setThrottle(launcher);
    Telemetry.log("Intake/Throttle", intake);
    Telemetry.log("Launcher/Throttle", launcher);
  }
}
