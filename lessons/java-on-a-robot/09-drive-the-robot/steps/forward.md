# Drive forward and back

Add these lines at the top of `teleopPeriodic`:

```java
double forward = -pad.getLeftY();
left.setThrottle(forward);
right.setThrottle(forward);
```

The first line is the one from the stick lesson, minus sign included: pushing the stick forward gives a positive
`forward`.

Then the same value goes to both motors, so both sides push the same way.

Try it: **Simulate**, **Enable teleop**, **Use the keyboard as a gamepad**, click on this text, and hold **W** for
a second. Then select **Check**.
