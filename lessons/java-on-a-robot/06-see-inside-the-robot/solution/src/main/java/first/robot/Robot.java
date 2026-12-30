// The parts of Robot.java this lesson changes, as they read at the end. The rest of the file is the template's.
import org.wpilib.telemetry.Telemetry;

public void teleopPeriodic() {
  boolean pressed = pad.getFaceDownButton();
  if (pressed) {
    motor.setThrottle(0.5);
  } else {
    motor.setThrottle(0);
  }
  Telemetry.log("Intake/Running", pressed);
  Telemetry.log("Intake/Throttle", motor.getThrottle());
}
