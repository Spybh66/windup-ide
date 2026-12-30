package first.robot;

/** One battery of the robot. */
public class Battery {
  private static final double LOW_VOLTS = 12.0;

  private double volts;

  public Battery(double volts) {
    this.volts = volts;
  }

  public boolean isLow() {
    return volts < LOW_VOLTS;
  }
}
