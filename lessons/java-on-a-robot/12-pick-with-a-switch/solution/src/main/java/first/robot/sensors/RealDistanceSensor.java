package first.robot.sensors;

/**
 * The distance sensor of a real robot. A real one would ask the sensor that is wired to the robot. This project
 * has no such sensor, so the class gives one fixed number that is easy to tell apart from the pretend sensor's.
 */
public class RealDistanceSensor implements DistanceSensor {
  @Override
  public double getMeters() {
    return 1.2;
  }
}
