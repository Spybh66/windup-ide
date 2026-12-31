package first.robot;

import frc.lib.util.BatteryModel;
import org.littletonrobotics.junction.AutoLogOutputManager;
import org.littletonrobotics.junction.LoggedRobot;
import org.littletonrobotics.junction.Logger;
import org.littletonrobotics.junction.networktables.NT4Publisher;
import org.wpilib.command3.Scheduler;

/** The robot program. It starts logging, builds the robot, and runs the command scheduler every loop. */
public class Robot extends LoggedRobot {
  private final RobotContainer container;

  public Robot() {
    super(Constants.LOOP_PERIOD_SECONDS);
    Logger.recordMetadata("Robot", "KitBot 2026");
    Logger.addDataReceiver(new NT4Publisher());
    Logger.start();

    // The handed-out drive code lives in the package "frc". This lets its pose and wheel values be logged too.
    AutoLogOutputManager.addPackage("frc");

    container = new RobotContainer();
  }

  @Override
  public void robotPeriodic() {
    // Runs every command that is scheduled, and each mechanism's periodic method
    Scheduler.getDefault().run();

    // The simulated drive motors report the current they used. This works out the battery voltage from it.
    if (Constants.CURRENT_MODE == Constants.Mode.SIM) {
      BatteryModel.setSimulatedBatteryLoadedVoltage();
    }
  }
}
