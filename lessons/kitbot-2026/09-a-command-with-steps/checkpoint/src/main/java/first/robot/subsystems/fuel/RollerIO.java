package first.robot.subsystems.fuel;

import org.littletonrobotics.junction.AutoLog;

/** What a roller needs from its hardware. The launcher and the feeder each have one. */
public interface RollerIO {
  /** Everything the hardware reports, read once per loop and logged. */
  @AutoLog
  class RollerInputs {
    public double velocityRotationsPerSecond = 0.0;
    public double volts = 0.0;
    public double currentAmps = 0.0;
  }

  /** Fills in the inputs with what the hardware reports now. */
  default void updateInputs(RollerInputs inputs) {}

  /** Sends a voltage to the motor. 12 is full power one way and -12 is full power the other way. */
  default void setVolts(double volts) {}
}
