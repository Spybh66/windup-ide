# Use your new class

A class is only a description. To use it, make an object from it, the same way you made the motors.

In `Robot.java`, add this line with the motors:

```java
FieldSim field = new FieldSim();
```

Then tell the object, on every loop, what the wheels are doing. Add this line inside `robotPeriodic`:

```java
field.update(left.getThrottle(), right.getThrottle());
```

It goes in `robotPeriodic` and not in `teleopPeriodic` because the floor is always there: the robot should move
in autonomous too.

`left.getThrottle()` asks the left motor what power it was last given. Those two values become `leftThrottle` and
`rightThrottle` inside `update`.

Try it: **Simulate**, **Enable teleop**, **Use the keyboard as a gamepad**, click on this text, and hold **W** for
a second. Then select **Check**.

The robot starts 2 meters along the field. The check passes when it has gone past 3 meters.
