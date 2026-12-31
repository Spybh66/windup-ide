package first.robot.subsystems.fuel;

import static org.wpilib.units.Units.Seconds;

import org.littletonrobotics.junction.Logger;
import org.wpilib.command3.Command;
import org.wpilib.command3.Mechanism;
import org.wpilib.command3.Scheduler;

/**
 * The KitBot's fuel mechanism. The launcher roller pulls fuel in and throws it out. The feeder roller decides
 * which: turning one way it carries fuel into the hopper, turning the other way it pushes fuel into the launcher.
 */
public class Fuel implements Mechanism {
  private final RollerIO launcher;
  private final RollerIO feeder;
  private final RollerInputsAutoLogged launcherInputs = new RollerInputsAutoLogged();
  private final RollerInputsAutoLogged feederInputs = new RollerInputsAutoLogged();

  public Fuel(RollerIO launcher, RollerIO feeder) {
    this.launcher = launcher;
    this.feeder = feeder;

    Scheduler.getDefault().addPeriodic(this::periodic);
  }

  /** Runs every loop, whether or not a command is using the mechanism. */
  private void periodic() {
    launcher.updateInputs(launcherInputs);
    feeder.updateInputs(feederInputs);
    Logger.processInputs(FuelConstants.NAME + "/Launcher", launcherInputs);
    Logger.processInputs(FuelConstants.NAME + "/Feeder", feederInputs);
  }

  private void stop() {
    launcher.setVolts(0.0);
    feeder.setVolts(0.0);
  }

  /** Picks fuel up off the floor and carries it into the hopper, for as long as the command runs. */
  public Command intake() {
    return this.run(
            c -> {
              launcher.setVolts(FuelConstants.INTAKE_LAUNCHER_VOLTS);
              feeder.setVolts(FuelConstants.INTAKE_FEEDER_VOLTS);
              c.park();
            })
        .whenCanceled(this::stop)
        .named("Intake");
  }

  /** Pushes fuel back out the way it came in. */
  public Command eject() {
    return this.run(
            c -> {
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
              launcher.setVolts(FuelConstants.LAUNCH_LAUNCHER_VOLTS);
              feeder.setVolts(FuelConstants.SPIN_UP_FEEDER_VOLTS);
              c.park();
            })
        .whenCanceled(this::stop)
        .named("Spin Up");
  }

  /** Gets the launcher up to speed, then feeds fuel into it until the command is stopped. */
  public Command launch() {
    return this.run(
            c -> {
              launcher.setVolts(FuelConstants.LAUNCH_LAUNCHER_VOLTS);
              feeder.setVolts(FuelConstants.SPIN_UP_FEEDER_VOLTS);
              c.wait(Seconds.of(FuelConstants.SPIN_UP_SECONDS));
              feeder.setVolts(FuelConstants.LAUNCH_FEEDER_VOLTS);
              c.park();
            })
        .whenCanceled(this::stop)
        .named("Launch");
  }
}
