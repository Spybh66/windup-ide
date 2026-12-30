# Drive until you are there

The robot starts at 2 meters. Two meters further on is the 4 meter mark.

In `Robot.java`, add one line to `autonomousStart`, so every autonomous run begins from the same place:

```java
public void autonomousStart() {
  timer.restart();
  field.reset();
}
```

Then add the driving to `autonomousPeriodic`:

```java
public void autonomousPeriodic() {
  runIntake(timer.get() < 2.0);
  if (field.getX() < 4.0) {
    left.setThrottle(0.5);
    right.setThrottle(0.5);
  } else {
    left.setThrottle(0);
    right.setThrottle(0);
  }
}
```

`field.getX()` runs your new method and gives back a number. `<` compares it with 4.0, and the `if` decides.

On every loop the robot asks "am I there yet?". While the answer is no, it drives. On the first loop where the
answer is yes, it stops. The robot is doing two things at once here, and neither waits for the other: the intake
goes by the clock, the drive by the distance.

Select **Simulate**, then **Enable autonomous**, wait three seconds, and select **Check**.
