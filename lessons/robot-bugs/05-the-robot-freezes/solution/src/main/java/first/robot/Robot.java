package first.robot;

import org.wpilib.drivers.motor.PWMSparkMax;
import org.wpilib.driverstation.Gamepad;
import org.wpilib.framework.TimedRobot;
import org.wpilib.telemetry.Telemetry;

/** Drives with the left stick and runs the launcher with the right bumper. */
public class Robot extends TimedRobot {
  private final Gamepad driver = new Gamepad(0);
  private final PWMSparkMax driveMotor = new PWMSparkMax(0);
  private final PWMSparkMax launcherMotor = new PWMSparkMax(3);

  @Override
  public void teleopPeriodic() {
    // Pushing the stick forward gives a negative number
    double forward = -driver.getLeftY();
    driveMotor.setThrottle(forward);
    Telemetry.log("Drive/Forward", forward);

    // Run the launcher while the bumper is held
    if (driver.getRightBumperButton()) {
      launcherMotor.setThrottle(0.8);
      Telemetry.log("Launcher/Throttle", 0.8);
    } else {
      launcherMotor.setThrottle(0.0);
      Telemetry.log("Launcher/Throttle", 0.0);
    }
  }
}
