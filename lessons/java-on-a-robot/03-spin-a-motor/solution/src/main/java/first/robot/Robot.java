// The parts of Robot.java this lesson changes, as they read at the end. The rest of the file is the template's.
import org.wpilib.drivers.motor.PWMSparkMax;

PWMSparkMax motor = new PWMSparkMax(0);
double speed = -0.5;

public void teleopPeriodic() { motor.setThrottle(speed); }
