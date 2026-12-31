package first.robot.subsystems.fuel;

import static org.wpilib.units.Units.Meters;
import static org.wpilib.units.Units.RotationsPerSecond;

import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;
import org.wpilib.math.interpolation.InterpolatingDoubleTreeMap;
import org.wpilib.units.measure.AngularVelocity;
import org.wpilib.units.measure.Distance;

/** The shots the team has tried, from near to far. */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class ShotTable {
  public static final List<ShotPoint> POINTS =
      List.of(
          new ShotPoint(2.5, 65.0),
          new ShotPoint(3.0, 69.0),
          new ShotPoint(3.5, 73.0),
          new ShotPoint(4.0, 78.0),
          new ShotPoint(4.5, 81.5),
          new ShotPoint(5.0, 85.0));

  // The same shots by distance. It works out the speeds in between.
  private static final InterpolatingDoubleTreeMap SPEEDS = new InterpolatingDoubleTreeMap();

  static {
    for (ShotPoint point : POINTS) {
      SPEEDS.put(point.meters(), point.rotationsPerSecond());
    }
  }

  /** How far a shot may be from one we tried. */
  private static final double REACH_METERS = 0.3;

  /** The tried shot closest to a distance, or empty when none is near it. */
  public static Optional<ShotPoint> closest(double meters) {
    return POINTS.stream()
        .filter(point -> Math.abs(point.meters() - meters) <= REACH_METERS)
        .min(Comparator.comparingDouble(point -> Math.abs(point.meters() - meters)));
  }

  /** The launcher speed for a distance, worked out from the two tried shots around it. */
  public static AngularVelocity speedFor(Distance distance) {
    return RotationsPerSecond.of(SPEEDS.get(distance.in(Meters)));
  }

  /** True when the table has a shot near this distance. */
  public static boolean inRange(Distance distance) {
    return closest(distance.in(Meters)).isPresent();
  }
}
