# The end of the trail

`MotorIOTalonFX.java` is the longest file here. You need three lines of it: [`runCurrent`][run].

```java
public void runCurrent(Current current) {
  motor.setControl(currentControl.withOutput(current).withMaxAbsDutyCycle(1.0));
}
```

`motor` is a `TalonFX`, and `currentControl` is a request object, as in your `RollerIOTalonFX`. This line sends the order
over the CAN bus. After it, the motor does the rest.

One question is left: which motor? `TowerConstants` passes in [`LEADER_PORT`][leader], which is `Ports.tower`. Open
`Ports.java` and find [`tower`][port].

On line 5 of `my-trace.txt`, write the CAN ID. Then select **Check**.

You have followed the whole trail. Read your five answers from the top: a button, a command, a mechanism's method,
a number, a class and a device.

```links
run: code perry/frc/lib/io/motor/MotorIOTalonFX.java public void runCurrent(Current current) {
leader: code perry/frc/robot/subsystems/tower/TowerConstants.java LEADER_PORT = Ports.tower
port: code perry/frc/robot/Ports.java public static final Device.CAN tower
```
