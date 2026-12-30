package first.robot.subsystems.fuel;

import com.ctre.phoenix6.BaseStatusSignal;
import com.ctre.phoenix6.CANBus;
import com.ctre.phoenix6.StatusSignal;
import com.ctre.phoenix6.configs.TalonFXConfiguration;
import com.ctre.phoenix6.controls.VoltageOut;
import com.ctre.phoenix6.hardware.TalonFX;
import com.ctre.phoenix6.signals.InvertedValue;
import com.ctre.phoenix6.signals.NeutralModeValue;
import org.wpilib.units.measure.AngularVelocity;
import org.wpilib.units.measure.Current;
import org.wpilib.units.measure.Voltage;

/** A real roller: one Kraken X60 motor, which has a TalonFX controller built in. */
public class RollerIOTalonFX implements RollerIO {
  private final TalonFX motor;
  private final double gearing;

  // One request object, reused every loop with a different voltage
  private final VoltageOut voltageRequest = new VoltageOut(0.0);

  // The values the motor reports over the CAN bus
  private final StatusSignal<AngularVelocity> velocity;
  private final StatusSignal<Voltage> volts;
  private final StatusSignal<Current> current;

  /**
   * @param id the CAN ID set on the motor
   * @param inverted true if a positive voltage should turn the motor clockwise
   * @param gearing how many turns of the motor make one turn of the roller
   */
  public RollerIOTalonFX(int id, boolean inverted, double gearing) {
    motor = new TalonFX(id, new CANBus("can_s0"));
    this.gearing = gearing;

    TalonFXConfiguration config = new TalonFXConfiguration();
    config.MotorOutput.Inverted = inverted ? InvertedValue.Clockwise_Positive : InvertedValue.CounterClockwise_Positive;
    config.MotorOutput.NeutralMode = NeutralModeValue.Coast;
    config.CurrentLimits.StatorCurrentLimit = 60.0;
    config.CurrentLimits.StatorCurrentLimitEnable = true;
    motor.getConfigurator().apply(config);

    velocity = motor.getVelocity();
    volts = motor.getMotorVoltage();
    current = motor.getStatorCurrent();
  }

  @Override
  public void updateInputs(RollerInputs inputs) {
    BaseStatusSignal.refreshAll(velocity, volts, current);

    inputs.velocityRotationsPerSecond = velocity.getValueAsDouble() / gearing;
    inputs.volts = volts.getValueAsDouble();
    inputs.currentAmps = current.getValueAsDouble();
  }

  @Override
  public void setVolts(double volts) {
    motor.setControl(voltageRequest.withOutput(volts));
  }
}
