// The parts of Robot.java this lesson changes, as they read at the end. The rest of the file is the template's.
Gamepad pad = new Gamepad(0);
PWMSparkMax left = new PWMSparkMax(1);
PWMSparkMax right = new PWMSparkMax(2);

public void teleopPeriodic() {
  double forward = -pad.getLeftY();
  double turn = pad.getRightX();
  left.setThrottle(forward + turn);
  right.setThrottle(forward - turn);
  boolean pressed = pad.getFaceDownButton();
  runIntake(pressed);
  Telemetry.log("Intake/Running", pressed);
  Telemetry.log("Intake/Throttle", motor.getThrottle());
}
