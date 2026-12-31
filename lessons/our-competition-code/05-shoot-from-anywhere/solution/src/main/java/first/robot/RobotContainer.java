package first.robot;

import static org.wpilib.units.Units.Seconds;

import first.robot.commands.DriveCommands;
import first.robot.commands.ShotCommands;
import first.robot.subsystems.fuel.Fuel;
import first.robot.subsystems.fuel.FuelConstants;
import first.robot.subsystems.fuel.ShotTable;
import frc.lib.util.LoggedTunableNumber;
import frc.robot.GlobalPoseEstimator;
import frc.robot.subsystems.drive.Drive;
import frc.robot.subsystems.drive.DriveConstants;
import org.littletonrobotics.junction.Logger;
import org.wpilib.command3.Command;
import org.wpilib.command3.Trigger;
import org.wpilib.command3.button.CommandGamepad;
import org.wpilib.math.geometry.Pose2d;
import org.wpilib.math.geometry.Rotation2d;
import org.wpilib.math.geometry.Transform2d;

/** Builds the mechanisms and says which control runs which command. */
public class RobotContainer {
  // The swerve drive is the team's own drive code. It is handed to you: you command it, you do not edit it.
  private final Drive drive = DriveConstants.get();
  private final Fuel fuel = FuelConstants.get();

  private final CommandGamepad driver = new CommandGamepad(Constants.DRIVER_PORT);

  // True while a launch would go where it should
  private final Trigger shotReady =
      fuel.launcherReady
          .and(DriveCommands::facingGoal)
          .and(() -> ShotTable.inRange(FieldConstants.distanceToGoal()));

  // Which autonomous routine to run. Change it on the dashboard before autonomous starts.
  private final LoggedTunableNumber autoChoice = new LoggedTunableNumber("Auto/Choice", 1.0);

  public RobotContainer() {
    // The drive measures how far it moves. It has to be told where it starts.
    GlobalPoseEstimator.getInstance().resetPose(FieldConstants.START);
    configureBindings();
  }

  private void configureBindings() {
    // Pushing a stick forward or to the left gives a negative number, so all three are flipped
    drive.setDefaultCommand(
        DriveCommands.fieldRelativeDrive(
            drive, () -> -driver.getLeftY(), () -> -driver.getLeftX(), () -> -driver.getRightX()));

    // Holding this button turns the robot to face the goal. The left stick still moves it.
    driver
        .faceLeft()
        .whileTrue(DriveCommands.aimAtGoal(drive, () -> -driver.getLeftY(), () -> -driver.getLeftX()));

    // Holding this button locks the wheels in an X so the robot is hard to push
    driver.faceRight().whileTrue(DriveCommands.stopWithX(drive));

    // This button does two jobs at once: it locks the wheels and launches
    driver
        .faceUp()
        .whileTrue(Command.parallel(DriveCommands.stopWithX(drive), fuel.launch()).named("Launch From X"));

    fuel.setDefaultCommand(fuel.hold());
    // One press starts the intake. It stops by itself when the hopper is full, or at a second press.
    driver.leftBumper().toggleOnTrue(fuel.intake());
    // Holding this button aims, waits until the shot is ready and launches
    driver
        .rightBumper()
        .whileTrue(
            ShotCommands.aimedShot(
                drive, fuel, () -> -driver.getLeftY(), () -> -driver.getLeftX(), shotReady));
    driver.faceDown().whileTrue(fuel.eject());
  }

  /** Builds the routine that is picked on the dashboard now. */
  public Command getAutonomousCommand() {
    int choice = (int) autoChoice.get();
    Command routine =
        switch (choice) {
          case 2 -> launchTwice();
          case 3 -> doNothing();
          default -> driveAndLaunch();
        };

    Logger.recordOutput("Auto/Chosen", routine.name());
    return routine;
  }

  /** For a match where the robot should stay out of the way. */
  private Command doNothing() {
    return Command.noRequirements(c -> {}).named("Do Nothing");
  }

  /** Drives one meter forward to the launching spot, then launches the fuel the robot starts with. */
  private Command driveAndLaunch() {
    return Command.noRequirements(
            c -> {
              // The target is worked out when autonomous starts, from where the robot is then
              Pose2d start = GlobalPoseEstimator.getInstance().getEstimatedPose();
              Pose2d target = start.transformBy(new Transform2d(1.0, 0.0, new Rotation2d()));

              // The launcher spins up on the way. It is stopped when the drive ends.
              c.awaitAny(DriveCommands.driveToPose(drive, target).withTimeout(Seconds.of(4.0)), fuel.spinUp());
              c.await(fuel.launch().withTimeout(Seconds.of(5.0)));
            })
        .named("Drive And Launch");
  }

  /** Launches the fuel the robot starts with, picks up more, then comes back and launches again. */
  private Command launchTwice() {
    return Command.noRequirements(
            c -> {
              Pose2d start = GlobalPoseEstimator.getInstance().getEstimatedPose();
              Pose2d launchSpot = start.transformBy(new Transform2d(1.0, 0.0, new Rotation2d()));
              Pose2d fuelSpot = start.transformBy(new Transform2d(1.0, 1.5, Rotation2d.CCW_90DEG));

              Logger.recordOutput("Auto/Step", "First launch");
              c.awaitAny(DriveCommands.driveToPose(drive, launchSpot).withTimeout(Seconds.of(4.0)), fuel.spinUp());
              c.await(fuel.launch().withTimeout(Seconds.of(3.0)));

              // Ends when the robot is there or when the hopper is full, whichever comes first
              Logger.recordOutput("Auto/Step", "Pick up fuel");
              c.awaitAny(DriveCommands.driveToPose(drive, fuelSpot).withTimeout(Seconds.of(4.0)), fuel.intake());

              Logger.recordOutput("Auto/Step", "Second launch");
              c.awaitAny(DriveCommands.driveToPose(drive, launchSpot).withTimeout(Seconds.of(4.0)), fuel.spinUp());
              c.await(fuel.launch().withTimeout(Seconds.of(3.0)));

              Logger.recordOutput("Auto/Step", "Done");
            })
        .named("Launch Twice");
  }
}
