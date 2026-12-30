// The parts of Robot.java this lesson changes, as they read at the end. The rest of the file is the template's.
double kP = 1.0;

public void autonomousPeriodic() {
  runIntake(timer.get() < 2.0);
  double error = 4.0 - field.getX();
  double power = error * kP;
  left.setThrottle(power);
  right.setThrottle(power);
}
