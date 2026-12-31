package first.robot.subsystems.fuel;

import org.littletonrobotics.junction.AutoLog;

/** What the fuel mechanism needs from the sensor in the hopper. */
public interface HopperSensorIO {
  /** What the sensor reports, read once per loop and logged. */
  @AutoLog
  class HopperInputs {
    public boolean full = false;
  }

  /** Fills in the inputs with what the sensor reports now. */
  default void updateInputs(HopperInputs inputs) {}
}
