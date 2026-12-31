package first.robot;

import static org.wpilib.units.Units.Meters;
import static org.wpilib.units.Units.RotationsPerSecond;

import first.robot.subsystems.fuel.ShotTable;
import frc.lib.util.BatteryModel;
import frc.robot.GlobalPoseEstimator;
import org.littletonrobotics.junction.AutoLogOutputManager;
import org.littletonrobotics.junction.LoggedRobot;
import org.littletonrobotics.junction.Logger;
import org.littletonrobotics.junction.networktables.NT4Publisher;
import org.littletonrobotics.junction.wpilog.WPILOGWriter;
import org.wpilib.command3.Command;
import org.wpilib.command3.Scheduler;
import org.wpilib.math.geometry.Pose2d;
import org.wpilib.units.measure.Distance;

/** The robot program. It starts logging, builds the robot, and runs the command scheduler every loop. */
public class Robot extends LoggedRobot {
  private final RobotContainer container;
  private Command auto;

  public Robot() {
    super(Constants.LOOP_PERIOD_SECONDS);
    Logger.recordMetadata("Robot", "KitBot 2026");
    Logger.addDataReceiver(new NT4Publisher());
    // Saves everything that is logged in a file: in the folder logs in the simulator, on a USB stick on a robot
    Logger.addDataReceiver(new WPILOGWriter());
    Logger.start();

    // The handed-out drive code lives in the package "frc". This lets its pose and wheel values be logged too.
    AutoLogOutputManager.addPackage("frc");

    container = new RobotContainer();
  }

  @Override
  public void robotPeriodic() {
    // Runs every command that is scheduled, and each mechanism's periodic method
    Scheduler.getDefault().run();
    logPose();

    // The simulated drive motors report the current they used. This works out the battery voltage from it.
    if (Constants.CURRENT_MODE == Constants.Mode.SIM) {
      BatteryModel.setSimulatedBatteryLoadedVoltage();
    }
  }

  /** Logs where the robot is as three plain numbers, which are easy to read and to graph. */
  private void logPose() {
    Pose2d pose = GlobalPoseEstimator.getInstance().getEstimatedPose();
    Logger.recordOutput("Drive/XMeters", pose.getX());
    Logger.recordOutput("Drive/YMeters", pose.getY());
    Logger.recordOutput("Drive/HeadingDegrees", pose.getRotation().getDegrees());

    Distance distance = FieldConstants.distanceToGoal();
    Logger.recordOutput("Shot/Meters", distance.in(Meters));
    Logger.recordOutput("Shot/TableSpeed", ShotTable.speedFor(distance).in(RotationsPerSecond));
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
