package first.robot.subsystems.fuel;

import static org.wpilib.units.Units.RotationsPerSecond;
import static org.wpilib.units.Units.Volts;

import com.ctre.phoenix6.configs.TalonFXConfiguration;
import frc.lib.actuators.flywheel.FlywheelActuator;
import frc.lib.io.motor.MotorIO.PIDSlot;
import java.util.function.Supplier;
import org.littletonrobotics.junction.Logger;
import org.wpilib.command3.Command;
import org.wpilib.command3.Mechanism;
import org.wpilib.command3.Scheduler;
import org.wpilib.command3.Trigger;
import org.wpilib.units.measure.AngularVelocity;

/**
 * The KitBot's fuel mechanism. The launcher roller pulls fuel in and throws it out. The feeder roller decides
 * which: turning one way it carries fuel into the hopper, turning the other way it pushes fuel into the launcher.
 */
public class Fuel implements Mechanism {
  /** What the mechanism is doing. It is always in exactly one of these states. */
  public enum State {
    IDLE,
    INTAKING,
    READY,
    LAUNCHING,
    EJECTING
  }

  private final FlywheelActuator<TalonFXConfiguration> launcher;
  private final FlywheelActuator<TalonFXConfiguration> feeder;
  private final HopperSensorIO hopperSensor;
  private final HopperInputsAutoLogged hopperInputs = new HopperInputsAutoLogged();
  private State state = State.IDLE;
  private AngularVelocity launcherTarget = RotationsPerSecond.zero();

  /** True while the launcher is close enough to its speed to launch well. */
  public final Trigger launcherReady = new Trigger(this::launcherAtSpeed);

  public Fuel(
      FlywheelActuator<TalonFXConfiguration> launcher,
      FlywheelActuator<TalonFXConfiguration> feeder,
      HopperSensorIO hopperSensor) {
    this.launcher = launcher;
    this.feeder = feeder;
    this.hopperSensor = hopperSensor;

    Scheduler.getDefault().addPeriodic(this::periodic);
  }

  /** Runs every loop, whether or not a command is using the mechanism. */
  private void periodic() {
    // Each actuator reads its motor and logs everything the motor reports
    launcher.periodic();
    feeder.periodic();
    hopperSensor.updateInputs(hopperInputs);
    Logger.processInputs(FuelConstants.NAME + "/Hopper", hopperInputs);
    Logger.recordOutput("Fuel/State", state);

    // The library logs speeds in radians per second. These are the numbers the team talks about.
    Logger.recordOutput("Fuel/Launcher/VelocityRotationsPerSecond", launcher.getVelocity().in(RotationsPerSecond));
    Logger.recordOutput("Fuel/Launcher/Volts", launcher.getAppliedVoltage().in(Volts));
    Logger.recordOutput("Fuel/Feeder/VelocityRotationsPerSecond", feeder.getVelocity().in(RotationsPerSecond));
    Logger.recordOutput("Fuel/Feeder/Volts", feeder.getAppliedVoltage().in(Volts));
  }

  private void stop() {
    launcher.runVoltage(Volts.of(0.0));
    feeder.runVoltage(Volts.of(0.0));
    Logger.recordOutput("Fuel/LauncherTarget", 0.0);
  }

  /** Tells the launcher's motor to hold a speed. The motor works out the current by itself. */
  private void runLauncher(AngularVelocity target) {
    launcherTarget = target;
    launcher.runVelocity(target, PIDSlot.SLOT_0);
    Logger.recordOutput("Fuel/LauncherTarget", target.in(RotationsPerSecond));
  }

  /** True when the launcher is close enough to the speed it was last asked for. */
  private boolean launcherAtSpeed() {
    AngularVelocity tolerance = RotationsPerSecond.of(FuelConstants.LAUNCHER_TOLERANCE_ROTATIONS_PER_SECOND);
    return launcher.getVelocity().isNear(launcherTarget, tolerance);
  }

  /** The speed for a launch without aiming, from the dashboard. */
  private static AngularVelocity dashboardSpeed() {
    return RotationsPerSecond.of(FuelConstants.LAUNCHER_ROTATIONS_PER_SECOND.get());
  }

  /** Runs when no other fuel command does. With fuel in the hopper, it keeps the launcher turning. */
  public Command hold() {
    return this.run(
            c -> {
              while (true) {
                if (hopperInputs.full) {
                  state = State.READY;
                  runLauncher(RotationsPerSecond.of(FuelConstants.READY_ROTATIONS_PER_SECOND));
                } else {
                  state = State.IDLE;
                  stop();
                }
                c.yield();
              }
            })
        .whenCanceled(this::stop)
        .named("Hold");
  }

  /** Picks fuel up off the floor and carries it into the hopper, until the hopper is full. */
  public Command intake() {
    return this.run(
            c -> {
              state = State.INTAKING;
              launcher.runVoltage(Volts.of(FuelConstants.INTAKE_LAUNCHER_VOLTS));
              feeder.runVoltage(Volts.of(FuelConstants.INTAKE_FEEDER_VOLTS));
              c.waitUntil(() -> hopperInputs.full);
              stop();
            })
        .whenCanceled(this::stop)
        .named("Intake");
  }

  /** Pushes fuel back out the way it came in. */
  public Command eject() {
    return this.run(
            c -> {
              state = State.EJECTING;
              launcher.runVoltage(Volts.of(-FuelConstants.INTAKE_LAUNCHER_VOLTS));
              feeder.runVoltage(Volts.of(-FuelConstants.INTAKE_FEEDER_VOLTS));
              c.park();
            })
        .whenCanceled(this::stop)
        .named("Eject");
  }

  /** Gets the launcher up to speed and holds the fuel back, ready for a launch. */
  public Command spinUp() {
    return spinUp(Fuel::dashboardSpeed);
  }

  /** Like spinUp, at a speed that is asked for again every loop. */
  public Command spinUp(Supplier<AngularVelocity> speed) {
    return this.run(
            c -> {
              state = State.READY;
              feeder.runVoltage(Volts.of(FuelConstants.SPIN_UP_FEEDER_VOLTS));
              while (true) {
                runLauncher(speed.get());
                c.yield();
              }
            })
        .whenCanceled(this::stop)
        .named("Spin Up");
  }

  /** Gets the launcher up to speed, then feeds fuel into it until the command is stopped. */
  public Command launch() {
    return launch(Fuel::dashboardSpeed);
  }

  /** Like launch, at a speed that is asked for again every loop. */
  public Command launch(Supplier<AngularVelocity> speed) {
    return this.run(
            c -> {
              state = State.LAUNCHING;
              feeder.runVoltage(Volts.of(FuelConstants.SPIN_UP_FEEDER_VOLTS));
              runLauncher(speed.get());
              while (!launcherAtSpeed()) {
                c.yield();
                runLauncher(speed.get());
              }

              feeder.runVoltage(Volts.of(FuelConstants.LAUNCH_FEEDER_VOLTS));
              while (true) {
                runLauncher(speed.get());
                c.yield();
              }
            })
        .whenCanceled(this::stop)
        .named("Launch");
  }
}
