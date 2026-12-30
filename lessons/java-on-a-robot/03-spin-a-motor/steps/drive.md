# Tell the motor to turn

An object does things through its **methods**. A method is called with a dot after the object's name:

```java
motor.setThrottle(speed);
```

Read it as "motor, set your throttle to speed". The value in the brackets is handed to the method.

A robot may only move while it is enabled, and the drivers are in charge during teleop. The block that runs 50
times each second in teleop is `teleopPeriodic`. Find it:

```java
public void teleopPeriodic() {}
```

and put the call inside:

```java
public void teleopPeriodic() { motor.setThrottle(speed); }
```

Select **Simulate**. When the robot program has started, select **Enable teleop**, then **Check**. The check reads the signal the simulated port 0
sends to its motor controller.
