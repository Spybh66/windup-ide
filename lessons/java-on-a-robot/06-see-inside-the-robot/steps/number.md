# Log a number

Knowing the button is pressed is not the same as knowing the motor is running. Report what the motor was told.

Add this line after the first `Telemetry.log` line:

```java
Telemetry.log("Intake/Throttle", motor.getThrottle());
```

`motor.getThrottle()` gives back the last throttle the motor was given. Its answer goes straight into
`Telemetry.log` as the value. A method call can stand anywhere a value can.

This is the same method name with a different kind of value: a `boolean` the first time, a `double` now. Java picks
the right version from the type you hand it.

Select **Simulate** and **Enable teleop** again, turn on the keyboard gamepad, hold **J**, and select **Check**.
