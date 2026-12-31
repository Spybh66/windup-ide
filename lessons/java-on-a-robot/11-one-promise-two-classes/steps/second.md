# A second class for the same promise

Select **Add the file for me**. `RealDistanceSensor.java` opens:

```java
public class RealDistanceSensor implements DistanceSensor {
  @Override
  public double getMeters() {
    return 1.2;
  }
}
```

On a real robot, this method would ask the sensor that is wired to the robot. This project has no such sensor, so
the method returns a fixed 1.2. That number is easy to tell apart from the pretend sensor's 2.5.

There are now two classes that implement `DistanceSensor`. Their insides may be as different as they like. From the
outside they look the same: each has a `getMeters` method that returns a `double`.

Select **Check**.
