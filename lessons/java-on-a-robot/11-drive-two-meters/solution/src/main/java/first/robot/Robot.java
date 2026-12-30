// The parts of Robot.java this lesson changes, as they read at the end. The rest of the file is the template's.
public void autonomousStart() {
  timer.restart();
  field.reset();
}

public void autonomousPeriodic() {
  runIntake(timer.get() < 2.0);
  if (field.getX() < 4.0) {
    left.setThrottle(0.5);
    right.setThrottle(0.5);
  } else {
    left.setThrottle(0);
    right.setThrottle(0);
  }
}
