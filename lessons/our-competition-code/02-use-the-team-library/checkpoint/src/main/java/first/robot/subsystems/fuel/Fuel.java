package first.robot.subsystems.fuel;

import org.littletonrobotics.junction.Logger;
import org.wpilib.command3.Command;
import org.wpilib.command3.Mechanism;
import org.wpilib.command3.Scheduler;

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

  private final RollerIO launcher;
  private final RollerIO feeder;
  private final HopperSensorIO hopperSensor;
  private final RollerInputsAutoLogged launcherInputs = new RollerInputsAutoLogged();
  private final RollerInputsAutoLogged feederInputs = new RollerInputsAutoLogged();
  private final HopperInputsAutoLogged hopperInputs = new HopperInputsAutoLogged();
  private State state = State.IDLE;

  public Fuel(RollerIO launcher, RollerIO feeder, HopperSensorIO hopperSensor) {
    this.launcher = launcher;
    this.feeder = feeder;
    this.hopperSensor = hopperSensor;

    Scheduler.getDefault().addPeriodic(this::periodic);
  }

  /** Runs every loop, whether or not a command is using the mechanism. */
  private void periodic() {
    launcher.updateInputs(launcherInputs);
    feeder.updateInputs(feederInputs);
    hopperSensor.updateInputs(hopperInputs);
    Logger.processInputs(FuelConstants.NAME + "/Launcher", launcherInputs);
    Logger.processInputs(FuelConstants.NAME + "/Feeder", feederInputs);
    Logger.processInputs(FuelConstants.NAME + "/Hopper", hopperInputs);
    Logger.recordOutput("Fuel/State", state);
  }

  private void stop() {
    launcher.setVolts(0.0);
    feeder.setVolts(0.0);
    Logger.recordOutput("Fuel/LauncherTarget", 0.0);
  }

  /** Works out the volts that bring the launcher to a speed and hold it there. Call it every loop. */
  private void runLauncher(double target) {
    double error = target - launcherInputs.velocityRotationsPerSecond;

    // The first part is a good guess for this speed. The second part corrects what the guess gets wrong.
    double volts = target * FuelConstants.LAUNCHER_KV.get() + error * FuelConstants.LAUNCHER_KP.get();
    launcher.setVolts(volts);

    Logger.recordOutput("Fuel/LauncherTarget", target);
    Logger.recordOutput("Fuel/LauncherError", error);
  }

  /** True when the launcher is close enough to its speed to launch well. */
  private boolean launcherAtSpeed() {
    double error = FuelConstants.LAUNCHER_ROTATIONS_PER_SECOND.get() - launcherInputs.velocityRotationsPerSecond;
    return Math.abs(error) < FuelConstants.LAUNCHER_TOLERANCE_ROTATIONS_PER_SECOND;
  }

  /** Runs when no other fuel command does. With fuel in the hopper, it keeps the launcher turning. */
  public Command hold() {
    return this.run(
            c -> {
              while (true) {
                if (hopperInputs.full) {
                  state = State.READY;
                  runLauncher(FuelConstants.READY_ROTATIONS_PER_SECOND);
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
              launcher.setVolts(FuelConstants.INTAKE_LAUNCHER_VOLTS);
              feeder.setVolts(FuelConstants.INTAKE_FEEDER_VOLTS);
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
              launcher.setVolts(-FuelConstants.INTAKE_LAUNCHER_VOLTS);
              feeder.setVolts(-FuelConstants.INTAKE_FEEDER_VOLTS);
              c.park();
            })
        .whenCanceled(this::stop)
        .named("Eject");
  }

  /** Gets the launcher up to speed and holds the fuel back, ready for a launch. */
  public Command spinUp() {
    return this.run(
            c -> {
              state = State.READY;
              feeder.setVolts(FuelConstants.SPIN_UP_FEEDER_VOLTS);
              while (true) {
                runLauncher(FuelConstants.LAUNCHER_ROTATIONS_PER_SECOND.get());
                c.yield();
              }
            })
        .whenCanceled(this::stop)
        .named("Spin Up");
  }

  /** Gets the launcher up to speed, then feeds fuel into it until the command is stopped. */
  public Command launch() {
    return this.run(
            c -> {
              state = State.LAUNCHING;
              feeder.setVolts(FuelConstants.SPIN_UP_FEEDER_VOLTS);
              while (!launcherAtSpeed()) {
                runLauncher(FuelConstants.LAUNCHER_ROTATIONS_PER_SECOND.get());
                c.yield();
              }

              feeder.setVolts(FuelConstants.LAUNCH_FEEDER_VOLTS);
              while (true) {
                runLauncher(FuelConstants.LAUNCHER_ROTATIONS_PER_SECOND.get());
                c.yield();
              }
            })
        .whenCanceled(this::stop)
        .named("Launch");
  }
}
