package first.robot.subsystems.drive;

import com.ctre.phoenix6.BaseStatusSignal;
import com.ctre.phoenix6.CANBus;
import com.ctre.phoenix6.StatusSignal;
import com.ctre.phoenix6.configs.TalonFXConfiguration;
import com.ctre.phoenix6.controls.Follower;
import com.ctre.phoenix6.controls.VoltageOut;
import com.ctre.phoenix6.hardware.TalonFX;
import com.ctre.phoenix6.signals.InvertedValue;
import com.ctre.phoenix6.signals.MotorAlignmentValue;
import com.ctre.phoenix6.signals.NeutralModeValue;
import first.robot.Ports;
import org.wpilib.units.measure.Angle;
import org.wpilib.units.measure.AngularVelocity;
import org.wpilib.units.measure.Voltage;

/** A real KitBot drivetrain with two Kraken X60 motors a side. On each side one motor leads and one follows. */
public class DriveIOTalonFX implements DriveIO {
  private static final CANBus BUS = new CANBus("can_s0");

  private final TalonFX leftLeader = new TalonFX(Ports.LEFT_LEADER, BUS);
  private final TalonFX leftFollower = new TalonFX(Ports.LEFT_FOLLOWER, BUS);
  private final TalonFX rightLeader = new TalonFX(Ports.RIGHT_LEADER, BUS);
  private final TalonFX rightFollower = new TalonFX(Ports.RIGHT_FOLLOWER, BUS);

  private final VoltageOut leftRequest = new VoltageOut(0.0);
  private final VoltageOut rightRequest = new VoltageOut(0.0);

  private final StatusSignal<Angle> leftPosition = leftLeader.getPosition();
  private final StatusSignal<Angle> rightPosition = rightLeader.getPosition();
  private final StatusSignal<AngularVelocity> leftVelocity = leftLeader.getVelocity();
  private final StatusSignal<AngularVelocity> rightVelocity = rightLeader.getVelocity();
  private final StatusSignal<Voltage> leftVolts = leftLeader.getMotorVoltage();
  private final StatusSignal<Voltage> rightVolts = rightLeader.getMotorVoltage();

  public DriveIOTalonFX() {
    TalonFXConfiguration config = new TalonFXConfiguration();
    config.MotorOutput.NeutralMode = NeutralModeValue.Brake;
    config.CurrentLimits.StatorCurrentLimit = 60.0;
    config.CurrentLimits.StatorCurrentLimitEnable = true;

    // The two sides face opposite ways, so one side is flipped to make positive mean forward on both
    config.MotorOutput.Inverted = InvertedValue.CounterClockwise_Positive;
    leftLeader.getConfigurator().apply(config);
    leftFollower.getConfigurator().apply(config);
    config.MotorOutput.Inverted = InvertedValue.Clockwise_Positive;
    rightLeader.getConfigurator().apply(config);
    rightFollower.getConfigurator().apply(config);

    leftFollower.setControl(new Follower(Ports.LEFT_LEADER, MotorAlignmentValue.Aligned));
    rightFollower.setControl(new Follower(Ports.RIGHT_LEADER, MotorAlignmentValue.Aligned));
  }

  @Override
  public void updateInputs(DriveInputs inputs) {
    BaseStatusSignal.refreshAll(leftPosition, rightPosition, leftVelocity, rightVelocity, leftVolts, rightVolts);

    inputs.leftPositionMeters = leftPosition.getValueAsDouble() * DriveConstants.METERS_PER_MOTOR_ROTATION;
    inputs.rightPositionMeters = rightPosition.getValueAsDouble() * DriveConstants.METERS_PER_MOTOR_ROTATION;
    inputs.leftVelocityMetersPerSecond = leftVelocity.getValueAsDouble() * DriveConstants.METERS_PER_MOTOR_ROTATION;
    inputs.rightVelocityMetersPerSecond = rightVelocity.getValueAsDouble() * DriveConstants.METERS_PER_MOTOR_ROTATION;
    inputs.leftVolts = leftVolts.getValueAsDouble();
    inputs.rightVolts = rightVolts.getValueAsDouble();

    // The KitBot has no gyro, so the heading is worked out from how much farther one side has rolled
    inputs.headingRadians =
        (inputs.rightPositionMeters - inputs.leftPositionMeters) / DriveConstants.TRACK_WIDTH_METERS;
  }

  @Override
  public void setVolts(double leftVolts, double rightVolts) {
    leftLeader.setControl(leftRequest.withOutput(leftVolts));
    rightLeader.setControl(rightRequest.withOutput(rightVolts));
  }
}
