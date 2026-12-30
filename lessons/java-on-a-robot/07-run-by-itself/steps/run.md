# Run, then stop

`timer.get()` gives back how many seconds have passed. Comparing two numbers with `<` gives a `boolean`, so it can
go straight into an `if`.

The template also put example code in `autonomousPeriodic`. Replace what is inside it, so the method reads:

```java
public void autonomousPeriodic() {
  if (timer.get() < 2.0) {
    motor.setThrottle(0.5);
  } else {
    motor.setThrottle(0);
  }
}
```

Read it aloud: "if less than 2 seconds have passed, run the motor, otherwise stop it".

Now try it:

1. Select **Simulate**.
2. Select **Enable autonomous**. Do not touch the keyboard: the robot is on its own.
3. Wait three seconds.
4. Select **Check**.

The check passes if the robot is in autonomous, the motor ran, and the motor has stopped.
