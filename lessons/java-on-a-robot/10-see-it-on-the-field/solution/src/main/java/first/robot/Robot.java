// The parts of Robot.java this lesson changes, as they read at the end. The rest of the file is the template's.
PWMSparkMax left = new PWMSparkMax(1);
PWMSparkMax right = new PWMSparkMax(2);
FieldSim field = new FieldSim();

public void robotPeriodic() {
  field.update(left.getThrottle(), right.getThrottle());
}
