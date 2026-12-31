# Keep the promise

A class that keeps [the promises of an interface][promise] is said to **implement** it.

Open `PretendDistanceSensor.java`, in the `sensors` folder. Change the line that starts the class, and add one line
above the method:

```java
public class PretendDistanceSensor implements DistanceSensor {
  @Override
  public double getMeters() {
    return 2.5;
  }
}
```

- `implements DistanceSensor` is the class signing up. From now on Java checks that the class has every method the
  interface lists. Leave one out and the project does not build.
- `@Override` marks a method that keeps a promise made somewhere else. It is a safety net. If you misspell the
  method's name, Java tells you, where without the mark it would quietly treat it as a new method.

[`robotPeriodic`][periodic] and [`teleopStart`][teleop] in `Robot.java` have had `@Override` above them all along. They keep promises
made by `TimedRobot`.

The pretend sensor needs no `import` for `DistanceSensor`. Both are in the package `first.robot.sensors`.

Select **Check**.

```links
promise: code src/main/java/first/robot/sensors/DistanceSensor.java double getMeters();
periodic: code src/main/java/first/robot/Robot.java public void robotPeriodic()
teleop: code src/main/java/first/robot/Robot.java public void teleopStart()
```
