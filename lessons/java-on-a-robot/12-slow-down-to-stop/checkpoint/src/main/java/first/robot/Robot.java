// Copyright (c) FIRST and other WPILib contributors.
// Open Source Software; you can modify and/or share it under the terms of
// the WPILib BSD license file in the root directory of this project.

package first.robot;

import org.wpilib.driverstation.Gamepad;
import org.wpilib.drivers.motor.PWMSparkMax;
import org.wpilib.framework.TimedRobot;
import org.wpilib.system.Timer;
import org.wpilib.telemetry.Telemetry;
import org.wpilib.tunable.Selectable;
import org.wpilib.tunable.Tunables;

/**
 * The methods in this class are called automatically corresponding to each mode, as described in
 * the TimedRobot documentation. If you change the name of this class or the package after creating
 * this project, you must also update the Main.java file in the project.
 */
public class Robot extends TimedRobot {
  private static final String DEFAULT_AUTO = "Default";
  private static final String CUSTOM_AUTO = "My Auto";
  private String autoSelected;
  private final Selectable<String> chooser = new Selectable<>();

  int loops = 0;
  PWMSparkMax motor = new PWMSparkMax(0);
  Gamepad pad = new Gamepad(0);
  PWMSparkMax left = new PWMSparkMax(1);
  PWMSparkMax right = new PWMSparkMax(2);
  Timer timer = new Timer();
  FieldSim field = new FieldSim();

  public void runIntake(boolean on) {
    if (on) {
      motor.setThrottle(0.5);
    } else {
      motor.setThrottle(0);
    }
  }

  /**
   * This function is run when the robot is first started up and should be used for any
   * initialization code.
   */
  public Robot() {
    chooser.addDefault("Default Auto", DEFAULT_AUTO);
    chooser.add("My Auto", CUSTOM_AUTO);
    Tunables.publish("Auto choices", chooser);
    System.out.println("Hello, robot");
  }

  /**
   * This function is called every 20 ms, no matter the mode. Use this for items like diagnostics
   * that you want ran during disabled, autonomous, teleoperated and utility.
   *
   * <p>This runs after the mode specific periodic functions, but before Tunable integrated
   * updating.
   */
  @Override
  public void robotPeriodic() {
    field.update(left.getThrottle(), right.getThrottle());
    loops = loops + 1;
    if (loops % 50 == 0) {
      System.out.println("Seconds: " + loops / 50);
    }
  }

  /** This function is called once when autonomous is enabled. */
  @Override
  public void autonomousStart() {
    timer.restart();
    field.reset();
  }

  /** This function is called periodically during autonomous. */
  @Override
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

  /** This function is called once when teleop is enabled. */
  @Override
  public void teleopStart() {
    System.out.println("Driver in control");
  }

  /** This function is called periodically during teleoperated mode. */
  @Override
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

  /** This function is called once when the robot is disabled. */
  @Override
  public void disabledStart() {}

  /** This function is called periodically when disabled. */
  @Override
  public void disabledPeriodic() {}

  /** This function is called once when utility mode is enabled. */
  @Override
  public void utilityStart() {}

  /** This function is called periodically during utility mode. */
  @Override
  public void utilityPeriodic() {}

  /** This function is called once when the robot is first started up. */
  @Override
  public void simulationStart() {}

  /** This function is called periodically whilst in simulation. */
  @Override
  public void simulationPeriodic() {}
}
