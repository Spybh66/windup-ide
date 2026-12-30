# Read the stick

Some methods **give a value back**. `pad.getLeftY()` gives back where the left stick is, forward and back, right
now. The value can be stored in a variable.

Change `teleopPeriodic` so it reads the stick and hands the value to the motor:

```java
public void teleopPeriodic() { double stick = pad.getLeftY(); motor.setThrottle(stick); }
```

`stick` is made inside the block, so it is new on every loop: 50 fresh readings each second.

Now try it:

1. Select **Simulate**, then **Enable teleop**.
2. Select **Use the keyboard as a gamepad**. A note lists the keys.
3. Click on this text so the keys do not go into the editor, then hold **S** for a second.
4. Select **Check**.

The check passes if the motor reached full power at any moment since the robot was enabled.
