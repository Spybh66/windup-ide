package first.robot.subsystems.drive;

import java.util.function.DoubleSupplier;
import org.littletonrobotics.junction.Logger;
import org.wpilib.command3.Command;
import org.wpilib.command3.Mechanism;
import org.wpilib.command3.Scheduler;
import org.wpilib.math.geometry.Pose2d;
import org.wpilib.math.geometry.Rotation2d;
import org.wpilib.math.kinematics.DifferentialDriveOdometry;

/** The KitBot's drivetrain: three wheels a side, steered by running the two sides at different speeds. */
public class Drive implements Mechanism {
  private final DriveIO io;
  private final DriveInputsAutoLogged inputs = new DriveInputsAutoLogged();

  // Works out where the robot is on the field from how far each side has rolled and which way it faces
  private final DifferentialDriveOdometry odometry =
      new DifferentialDriveOdometry(new Rotation2d(), 0.0, 0.0, new Pose2d(2.0, 4.0, new Rotation2d()));

  public Drive(DriveIO io) {
    this.io = io;

    Scheduler.getDefault().addPeriodic(this::periodic);
  }

  /** Runs every loop, whether or not a command is using the drive. */
  private void periodic() {
    io.updateInputs(inputs);
    Logger.processInputs(DriveConstants.NAME, inputs);

    odometry.update(new Rotation2d(inputs.headingRadians), inputs.leftPositionMeters, inputs.rightPositionMeters);
    Logger.recordOutput(DriveConstants.NAME + "/Pose", odometry.getPose());
    Logger.recordOutput(DriveConstants.NAME + "/DistanceMeters", getDistanceMeters());
  }

  private void stop() {
    io.setVolts(0.0, 0.0);
  }

  /** How far the robot has rolled since it started: the average of the two sides. */
  public double getDistanceMeters() {
    return (inputs.leftPositionMeters + inputs.rightPositionMeters) / 2.0;
  }

  /**
   * Drives with one number for forward and one for turning, each from -1 to 1. A positive turn is to the left.
   */
  public Command arcade(DoubleSupplier forward, DoubleSupplier turn) {
    return this.run(
            c -> {
              while (true) {
                double left = forward.getAsDouble() - turn.getAsDouble();
                double right = forward.getAsDouble() + turn.getAsDouble();
                io.setVolts(left * 12.0, right * 12.0);
                c.yield();
              }
            })
        .whenCanceled(this::stop)
        .named("Arcade Drive");
  }

  /** Drives straight for a number of meters, slowing down as it gets close, then stops. */
  public Command driveDistance(double meters) {
    return this.run(
            c -> {
              double target = getDistanceMeters() + meters;
              double error = target - getDistanceMeters();
              while (Math.abs(error) > DriveConstants.DISTANCE_TOLERANCE) {
                double volts = Math.clamp(error * DriveConstants.DISTANCE_KP, -6.0, 6.0);
                io.setVolts(volts, volts);
                c.yield();
                error = target - getDistanceMeters();
              }
              stop();
            })
        .whenCanceled(this::stop)
        .named("Drive Distance");
  }
}
