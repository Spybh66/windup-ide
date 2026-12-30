// The parts of Robot.java this lesson changes, as they read at the end. The rest of the file is the template's.
import org.wpilib.driverstation.Gamepad;
import org.wpilib.drivers.motor.PWMSparkMax;

PWMSparkMax motor = new PWMSparkMax(0);
Gamepad pad = new Gamepad(0);

public void teleopPeriodic() { double stick = -pad.getLeftY(); motor.setThrottle(stick); }
