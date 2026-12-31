// Copyright (c) FIRST and other WPILib contributors.
// Open Source Software; you can modify and/or share it under the terms of
// the WPILib BSD license file in the root directory of this project.

package first.robot;

import first.robot.sensors.DistanceSensor;
import first.robot.sensors.PretendDistanceSensor;
import first.robot.sensors.RealDistanceSensor;
import java.util.function.DoubleSupplier;
import org.wpilib.framework.TimedRobot;
import org.wpilib.tunable.Selectable;
import org.wpilib.tunable.Tunables;

/**
 * The methods in this class are called automatically corresponding to each mode, as described in
 * the TimedRobot documentation. If you change the name of this class or the package after creating
 * this project, you must also update the Main.java file in the project.
 */
public class Robot extends TimedRobot {
  int loops = 0;
  private static final String DEFAULT_AUTO = "Default";
  private static final String CUSTOM_AUTO = "My Auto";
  private String autoSelected;
  private final Selectable<String> chooser = new Selectable<>();

  /**
   * This function is run when the robot is first started up and should be used for any
   * initialization code.
   */
  public Robot() {
    chooser.addDefault("Default Auto", DEFAULT_AUTO);
    chooser.add("My Auto", CUSTOM_AUTO);
    Tunables.publish("Auto choices", chooser);
    System.out.println("Hello, robot");
    sayReady();
    Battery battery = new Battery(11.4);
    System.out.println("Main battery low: " + battery.isLow());
    Battery spare = new Battery(12.6);
    System.out.println("Spare battery low: " + spare.isLow());
    System.out.println("75 loops in seconds: " + toSeconds(75));
    int count = 3;
    while (count > 0) {
      System.out.println("Starting in " + count);
      count = count - 1;
    }
    for (int i = 1; i <= 4; i++) {
      System.out.println("Checking motor " + i);
    }
    double metersToGo = 3.0;
    while (true) {
      System.out.println("Meters to go: " + metersToGo);
      if (metersToGo <= 1.0) {
        break;
      }
      metersToGo = metersToGo - 1.0;
    }
    DistanceSensor sensor =
        switch (Constants.SENSOR_KIND) {
          case "real" -> new RealDistanceSensor();
          case "pretend" -> new PretendDistanceSensor();
          default ->
              new DistanceSensor() {
                @Override
                public double getMeters() {
                  return 0.0;
                }
              };
        };
    System.out.println("Distance: " + sensor.getMeters() + " meters");
    runTwice(() -> System.out.println("Beep"));
    printReading("Target", () -> 4.2);
    runTwice(this::sayReady);
  }

  public void sayReady() {
    System.out.println("Robot ready");
  }

  public double toSeconds(int loopCount) {
    return loopCount / Constants.LOOPS_PER_SECOND;
  }

  public void runTwice(Runnable job) {
    job.run();
    job.run();
  }

  public void printReading(String label, DoubleSupplier reading) {
    System.out.println(label + ": " + reading.getAsDouble());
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
    loops = loops + 1;
    if (loops % 50 == 0) {
      System.out.println("Seconds: " + loops / 50);
    }
  }

  /** This function is called once when autonomous is enabled. */
  @Override
  public void autonomousStart() {
    autoSelected = chooser.getSelected();
    // autoSelected = SmartDashboard.getString("Auto Selector", DEFAULT_AUTO);
    System.out.println("Auto selected: " + autoSelected);
  }

  /** This function is called periodically during autonomous. */
  @Override
  public void autonomousPeriodic() {
    switch (autoSelected) {
      case CUSTOM_AUTO:
        // Put custom auto code here
        break;
      case DEFAULT_AUTO:
      default:
        // Put default auto code here
        break;
    }
  }

  /** This function is called once when teleop is enabled. */
  @Override
  public void teleopStart() {
    System.out.println("Driver in control");
  }

  /** This function is called periodically during teleoperated mode. */
  @Override
  public void teleopPeriodic() {}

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
