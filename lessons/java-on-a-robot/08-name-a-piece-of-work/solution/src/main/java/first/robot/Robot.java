// The parts of Robot.java this lesson changes, as they read at the end. The rest of the file is the template's.
Timer timer = new Timer();

public void runIntake(boolean on) {
  if (on) {
    motor.setThrottle(0.5);
  } else {
    motor.setThrottle(0);
  }
}

public void autonomousPeriodic() {
  runIntake(timer.get() < 2.0);
}

public void teleopPeriodic() {
  boolean pressed = pad.getFaceDownButton();
  runIntake(pressed);
  Telemetry.log("Intake/Running", pressed);
  Telemetry.log("Intake/Throttle", motor.getThrottle());
}
