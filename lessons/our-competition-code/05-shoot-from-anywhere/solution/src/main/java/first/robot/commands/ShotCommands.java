package first.robot.commands;

import first.robot.FieldConstants;
import first.robot.subsystems.fuel.Fuel;
import first.robot.subsystems.fuel.ShotTable;
import frc.robot.subsystems.drive.Drive;
import java.util.function.DoubleSupplier;
import java.util.function.Supplier;
import org.littletonrobotics.junction.Logger;
import org.wpilib.command3.Command;
import org.wpilib.command3.Trigger;
import org.wpilib.units.measure.AngularVelocity;

/** Commands that use the drive and the fuel mechanism together to make a shot. */
public final class ShotCommands {
  private ShotCommands() {}

  /** One more than every other command, so no other button can end a shot that has started. */
  public static final int SHOT_PRIORITY = Command.DEFAULT_PRIORITY + 1;

  /**
   * Turns to the goal and gets the launcher up to speed, both at once, then launches when the shot is ready.
   *
   * @param forward -1 to 1, how the driver moves the robot away from them while it aims
   * @param left -1 to 1, how the driver moves the robot to the left while it aims
   * @param ready true when the robot is aimed and the launcher is at speed
   */
  public static Command aimedShot(
      Drive drive, Fuel fuel, DoubleSupplier forward, DoubleSupplier left, Trigger ready) {
    Supplier<AngularVelocity> speed = () -> ShotTable.speedFor(FieldConstants.distanceToGoal());

    return Command.requiring(drive, fuel)
        .executing(
            c -> {
              Logger.recordOutput("Shot/Step", "Getting ready");
              c.fork(DriveCommands.aimAtGoal(drive, forward, left), fuel.spinUp(speed));
              // Triggers update once a loop. This gives ready a loop to see the launcher's new speed.
              c.yield();
              c.waitUntil(ready);

              Logger.recordOutput("Shot/Step", "Launching");
              c.await(fuel.launch(speed));
            })
        .withPriority(SHOT_PRIORITY)
        .named("Aimed Shot");
  }
}
