package first.robot.sensors;

/** Stands in for a distance sensor. It always measures the same distance. */
public class PretendDistanceSensor implements DistanceSensor {
  @Override
  public double getMeters() {
    return 2.5;
  }
}
