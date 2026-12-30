// The parts of Robot.java this lesson changes, as they read at the end. The rest of the file is the template's.
PWMSparkMax motor = new PWMSparkMax(0);
Gamepad pad = new Gamepad(0);

public void teleopPeriodic() {
  boolean pressed = pad.getFaceDownButton();
  if (pressed) {
    motor.setThrottle(0.5);
  } else {
    motor.setThrottle(0);
  }
}
