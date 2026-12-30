// The parts of Robot.java this lesson changes, as they read at the end. The rest of the file is the template's.
import org.wpilib.system.Timer;

PWMSparkMax motor = new PWMSparkMax(0);
Timer timer = new Timer();

public void autonomousStart() {
  timer.restart();
}

public void autonomousPeriodic() {
  if (timer.get() < 2.0) {
    motor.setThrottle(0.5);
  } else {
    motor.setThrottle(0);
  }
}
