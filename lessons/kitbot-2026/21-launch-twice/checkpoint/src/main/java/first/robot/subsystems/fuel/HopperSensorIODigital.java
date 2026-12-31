package first.robot.subsystems.fuel;

import org.wpilib.hardware.discrete.DigitalInput;

/**
 * A beam break sensor at the top of the hopper: a light on one side and an eye on the other. When fuel is piled
 * high enough to block the light, the hopper is full.
 *
 * <p>The robot library simulates its own digital inputs, so this one class works on a real robot and in the
 * simulator. In the simulator you play the part of the fuel, by changing the input in the Simulation GUI.
 */
public class HopperSensorIODigital implements HopperSensorIO {
  private final DigitalInput beam;

  /** @param channel the digital input the sensor is plugged into */
  public HopperSensorIODigital(int channel) {
    beam = new DigitalInput(channel);
  }

  @Override
  public void updateInputs(HopperInputs inputs) {
    // The input is true while the eye sees the light, which is when there is no fuel in the way
    inputs.full = !beam.get();
  }
}
