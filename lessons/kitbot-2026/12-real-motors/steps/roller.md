# A roller on a real motor

Select **Add the file for me**. `RollerIOTalonFX.java` opens next to `RollerIOSim.java`.

Compare the two. Both say `implements RollerIO`, keep the same two promises, and fill in the same three inputs.
Where the simulated class does arithmetic, this one asks a motor.

```java
motor = new TalonFX(id, new CANBus("can_s0"));
```

This makes the object that stands for the motor. `id` is the motor's CAN ID, and the `CANBus` names the cable the
motors are wired to.

The lines that start with `config` are settings sent to the motor once, when the robot turns on: which way is
positive, whether to coast when unpowered, and a limit on current to protect the motor.

```java
private final VoltageOut voltageRequest = new VoltageOut(0.0);
```

A TalonFX is given orders as **request** objects. `setVolts` runs 50 times each second. It does not make a new
request each time. It keeps this one and changes the voltage in it: `voltageRequest.withOutput(volts)`.

```java
private final StatusSignal<AngularVelocity> velocity;
```

A **status signal** is one value the motor reports over the CAN bus. `updateInputs` refreshes all three signals
with one call, `BaseStatusSignal.refreshAll(...)`, and copies them into the inputs.

The velocity is divided by `gearing`, because the motor reports its own speed and the input is the speed of the
roller.
