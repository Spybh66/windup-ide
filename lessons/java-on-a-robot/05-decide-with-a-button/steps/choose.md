# Choose with if and else

Add the decision after the `boolean pressed` line:

```java
public void teleopPeriodic() {
  boolean pressed = pad.getFaceDownButton();
  if (pressed) {
    motor.setThrottle(0.5);
  } else {
    motor.setThrottle(0);
  }
}
```

Read it aloud: "if pressed, set the throttle to 0.5, otherwise set it to 0". Only one of the two blocks runs on
each loop.

The `else` matters. A motor controller keeps doing the last thing it was told. Without the `else`, the motor would
start on the first press and never stop.

Now try it:

1. Select **Simulate**, then **Enable teleop**.
2. Select **Use the keyboard as a gamepad**. The **J** key is the bottom button.
3. Click on this text, hold **J** for a second, then let go.
4. Select **Check**.

The check passes if the motor ran while the button was held, and is stopped now.
