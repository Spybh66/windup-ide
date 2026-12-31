package first.robot;

import org.wpilib.drivers.motor.PWMSparkMax;
import org.wpilib.driverstation.Gamepad;
import org.wpilib.framework.TimedRobot;
import org.wpilib.telemetry.Telemetry;

/** The left bumper pulls fuel in, and the bottom face button pushes it out. */
public class Robot extends TimedRobot {
  private final Gamepad driver = new Gamepad(0);
  private final PWMSparkMax intakeMotor = new PWMSparkMax(2);

  @Override
  public void teleopPeriodic() {
    double throttle;

    // Pull fuel in
    if (driver.getLeftBumperButton()) {
      throttle = 0.6;
    } else {
      throttle = 0.0;
    }

    // Push fuel out
    if (driver.getFaceDownButton()) {
      throttle = -0.6;
    } else {
      throttle = 0.0;
    }

    intakeMotor.setThrottle(throttle);
    Telemetry.log("Intake/Throttle", throttle);
  }
}
