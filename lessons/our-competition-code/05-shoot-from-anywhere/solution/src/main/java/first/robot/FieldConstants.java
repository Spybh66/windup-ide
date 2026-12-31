package first.robot;

import static org.wpilib.units.Units.Meters;

import frc.robot.GlobalPoseEstimator;
import org.wpilib.driverstation.Alliance;
import org.wpilib.driverstation.MatchState;
import org.wpilib.math.geometry.Pose2d;
import org.wpilib.math.geometry.Rotation2d;
import org.wpilib.math.geometry.Translation2d;
import org.wpilib.units.measure.Distance;

/** Places on the field, in meters. The middle of the field is x 0 and y 0. */
public final class FieldConstants {
  private FieldConstants() {}

  /** The middle of the red alliance's hub. */
  public static final Translation2d RED_GOAL = new Translation2d(3.645, 0.0);

  /** Where the robot is when the program starts: in the middle of the field, facing the goal. */
  public static final Pose2d START = new Pose2d(0.0, 0.0, new Rotation2d());

  /** The middle of our own hub. With no alliance set, it is the red one. */
  public static Translation2d goal() {
    boolean blue = MatchState.getAlliance().orElse(Alliance.RED) == Alliance.BLUE;
    return blue ? flip(RED_GOAL) : RED_GOAL;
  }

  /** The same place for the other alliance: half a turn around the middle of the field. */
  public static Translation2d flip(Translation2d place) {
    return new Translation2d(-place.getX(), -place.getY());
  }

  /** How far the robot is from the middle of our hub. */
  public static Distance distanceToGoal() {
    Pose2d pose = GlobalPoseEstimator.getInstance().getEstimatedPose();
    return Meters.of(pose.getTranslation().getDistance(goal()));
  }
}
