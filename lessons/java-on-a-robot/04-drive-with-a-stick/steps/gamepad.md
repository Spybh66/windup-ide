# Make a gamepad object

A gamepad is an object too, made the same way as the motor.

Add this line with the other `import` lines:

```java
import org.wpilib.driverstation.Gamepad;
```

Then add this line after the motor:

```java
Gamepad pad = new Gamepad(0);
```

The `0` here is not a wire on the robot. The driver's laptop numbers the gamepads plugged into it, starting at 0.
