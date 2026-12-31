# The layer in between

`Tower` calls `io.runCurrent(...)`. On your KitBot, `io` would be a `RollerIO`. Here it is a `FlywheelActuator`, from the
team library.

An **actuator** in the library is a motor with everything a mechanism needs around it: its log values, its tunable
gains, and checks such as whether it is stalled. Every spinning part of Perry uses the same class, so nobody writes a
`RollerIO` for each one.

Open `Actuator.java` and find [`runCurrent`][run]. It has one line, which hands the job on to another `io`. That one is a
`MotorIO`, the interface for one motor. It is to the library what `RollerIO` was to you.

```java
public void runCurrent(Current current) {
  io.runCurrent(current);
}
```

Who decides which `MotorIO` it is? The same kind of method as in your `FuelConstants`:
[`get`][get], at the end of `TowerConstants.java`. It is a `switch` on the mode, with a third case. `REPLAY` runs a saved
log through the code.

On line 4 of `my-trace.txt`, write the name of the class that talks to the motor when the mode is
[`REAL`][real]. Then select **Check**.

```links
run: code perry/frc/lib/actuators/Actuator.java public void runCurrent(Current current) {
get: code perry/frc/robot/subsystems/tower/TowerConstants.java public static Tower get()
real: code perry/frc/robot/subsystems/tower/TowerConstants.java case REAL ->
```
