package first.robot;

/** One battery of the robot. */
public class Battery {
  private double volts;

  public Battery(double volts) {
    this.volts = volts;
  }

  public boolean isLow() {
    return volts < 12.0;
  }
}
