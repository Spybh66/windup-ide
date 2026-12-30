package first.robot;

import org.wpilib.drivers.motor.PWMSparkMax;
import org.wpilib.driverstation.Gamepad;
import org.wpilib.framework.TimedRobot;
import org.wpilib.telemetry.Telemetry;

/** Drives forward and back with the left stick. */
public class Robot extends TimedRobot {
  private final Gamepad driver = new Gamepad(0);
  private final PWMSparkMax leftMotor = new PWMSparkMax(0);
  private final PWMSparkMax rightMotor = new PWMSparkMax(1);
  private double forward = 0.0;

  public Robot() {
    // The right side is mounted the other way round
    rightMotor.setInverted(true);
  }

  @Override
  public void teleopStart() {
    // Pushing the stick forward gives a negative number
    forward = -driver.getLeftY();
  }

  @Override
  public void teleopPeriodic() {
    leftMotor.setThrottle(forward);
    rightMotor.setThrottle(forward);
    Telemetry.log("Drive/Forward", forward);
  }
}
