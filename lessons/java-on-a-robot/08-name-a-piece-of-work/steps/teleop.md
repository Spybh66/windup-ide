# Call it from teleop

In `teleopPeriodic`, delete the `if` and `else` blocks and put one line in their place:

```java
public void teleopPeriodic() {
  boolean pressed = pad.getFaceDownButton();
  runIntake(pressed);
  Telemetry.log("Intake/Running", pressed);
  Telemetry.log("Intake/Throttle", motor.getThrottle());
}
```

`runIntake(pressed)` hands the value of `pressed` to the method. Inside `runIntake` that value is called `on`. The
two names do not have to match: the caller's name and the parameter's name are separate.

The method now reads like a sentence: read the button, run the intake, report.

Test it the way you did before: **Simulate**, **Enable teleop**, **Use the keyboard as a gamepad**, click on this
text, hold **J** for a second, let go, and select **Check**.
