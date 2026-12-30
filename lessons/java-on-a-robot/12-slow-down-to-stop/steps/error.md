# How far is left?

In `Robot.java`, add a number with the motors, near the top of the class:

```java
double kP = 1.0;
```

Then change `autonomousPeriodic`. The `if` and `else` go, and four lines take their place:

```java
public void autonomousPeriodic() {
  runIntake(timer.get() < 2.0);
  double error = 4.0 - field.getX();
  double power = error * kP;
  left.setThrottle(power);
  right.setThrottle(power);
}
```

Follow the numbers as the robot moves:

- At the start it is at 2 meters. The error is 2. Power is 2 times 1.0, which is more than a motor can give, so
  the motor runs at full power.
- At 3.5 meters the error is 0.5, so the power is 0.5.
- At 3.9 meters the error is 0.1, so the power is 0.1. The robot is creeping.
- At 4 meters the error is 0 and so is the power. The robot has stopped, with no `if` in sight.

`kP` is how strongly the robot reacts to the error. Engineers call it the **proportional gain**. Giving it a name
and one place to live means you can tune the robot by changing a single number.

Select **Simulate**, then **Enable autonomous**, wait three seconds, and select **Check**.
