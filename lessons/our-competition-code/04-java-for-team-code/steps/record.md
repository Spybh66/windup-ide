# Records: a class that only holds values

One line of the table has two numbers: a distance and a speed. They belong together, so they go in one object. With a
class you would write two fields, a constructor that fills them in, and a method to read each one.

A **record** is all of that in one line. Right-click the `fuel` folder in the file list, select **New File**, and name it
`ShotPoint.java`. Put this in it:

```java
package first.robot.subsystems.fuel;

/** One shot the team tried: how far the hub was, and the launcher speed that scored. */
public record ShotPoint(double meters, double rotationsPerSecond) {}
```

You make one with `new ShotPoint(3.0, 69.0)`. You read it with a method that has the name of the value:
`point.meters()`. There is no `get` in front.

A record cannot change once it is made. That is a good thing for a measurement.

You have used one already. [`PID`][pid] is a record with seven numbers.

```links
pid: code src/main/java/frc/lib/util/PID.java public record PID(
```
