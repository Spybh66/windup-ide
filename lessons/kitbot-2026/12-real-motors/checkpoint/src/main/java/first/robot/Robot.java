package first.robot;

import org.littletonrobotics.junction.LoggedRobot;
import org.littletonrobotics.junction.Logger;
import org.littletonrobotics.junction.networktables.NT4Publisher;
import org.wpilib.command3.Command;
import org.wpilib.command3.Scheduler;

/** The robot program. It starts logging, builds the robot, and runs the command scheduler every loop. */
public class Robot extends LoggedRobot {
  private final RobotContainer container;
  private Command auto;

  public Robot() {
    super(Constants.LOOP_PERIOD_SECONDS);
    Logger.recordMetadata("Robot", "KitBot 2026");
    Logger.addDataReceiver(new NT4Publisher());
    Logger.start();

    container = new RobotContainer();
  }

  @Override
  public void robotPeriodic() {
    // Runs every command that is scheduled, and each mechanism's periodic method
    Scheduler.getDefault().run();
  }

  @Override
  public void autonomousStart() {
    auto = container.getAutonomousCommand();
    Scheduler.getDefault().schedule(auto);
  }

  @Override
  public void autonomousEnd() {
    if (auto != null) {
      Scheduler.getDefault().cancel(auto);
    }
  }
}
