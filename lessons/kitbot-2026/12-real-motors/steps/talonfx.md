# A roller on a real motor

The standard KitBot uses CIM motors and SPARK MAX controllers. Our team builds with **Kraken X60** motors, which
have a controller named **TalonFX** built in. Its library is called Phoenix 6.

This is what the real roller class would look like. **It is not checked in the browser. It is for the real
robot**, and the project needs the Phoenix 6 vendor library before it will build.

```java
package first.robot.subsystems.fuel;

import com.ctre.phoenix6.controls.VoltageOut;
import com.ctre.phoenix6.hardware.TalonFX;

/** A roller turned by a Kraken X60 motor, through its built-in TalonFX controller. */
public class RollerIOTalonFX implements RollerIO {
  private final TalonFX motor;
  private final VoltageOut request = new VoltageOut(0.0);

  public RollerIOTalonFX(int canId) {
    motor = new TalonFX(canId);
  }

  @Override
  public void updateInputs(RollerInputs inputs) {
    inputs.velocityRotationsPerSecond = motor.getVelocity().getValueAsDouble();
    inputs.volts = motor.getMotorVoltage().getValueAsDouble();
    inputs.currentAmps = motor.getStatorCurrent().getValueAsDouble();
  }

  @Override
  public void setVolts(double volts) {
    motor.setControl(request.withOutput(volts));
  }
}
```

Compare it with `RollerIOSim`. It implements the same interface, keeps the same two promises and fills in the
same three inputs. Where the simulated class does arithmetic, this one asks a motor.

With that file in the project, one line of `FuelConstants.get()` changes:

```java
case REAL -> new Fuel(new RollerIOTalonFX(Ports.LAUNCHER), new RollerIOTalonFX(Ports.FEEDER));
```

This is where the IDs in `Ports.java` are used. `Fuel.java` does not change at all.
