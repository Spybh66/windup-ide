package first.robot;

import org.wpilib.math.geometry.Pose2d;
import org.wpilib.math.geometry.Rotation2d;
import org.wpilib.math.geometry.Translation2d;

/** Places on the field, in meters. The middle of the field is x 0 and y 0. */
public final class FieldConstants {
  private FieldConstants() {}

  /** The middle of the hub the robot launches at. */
  public static final Translation2d GOAL = new Translation2d(3.645, 0.0);

  /** Where the robot is when the program starts: in the middle of the field, facing the goal. */
  public static final Pose2d START = new Pose2d(0.0, 0.0, new Rotation2d());
}
