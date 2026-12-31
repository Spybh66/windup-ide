# A class with no name

What should the robot use when the setting is something else, such as `"none"`? It needs an object that keeps the
`DistanceSensor` promise and does nothing useful. Writing a whole new file for that is a lot of ceremony.

Java lets you write a small class right where the object is made. Change [the `switch`][switch] to:

```java
DistanceSensor sensor =
    switch (Constants.SENSOR_KIND) {
      case "real" -> new RealDistanceSensor();
      case "pretend" -> new PretendDistanceSensor();
      default ->
          new DistanceSensor() {
            @Override
            public double getMeters() {
              return 0.0;
            }
          };
    };
```

`new DistanceSensor() { ... }` does two things at once. It writes a class that implements `DistanceSensor`, with
the body between the braces, and it makes one object of that class. The class never gets a name, so it is called an
**anonymous class**.

Mind the punctuation: the anonymous class ends with `};`, and so does the whole `switch`.

To see it work, open `Constants.java` and change [the setting][setting] to `"none"`:

```java
public static final String SENSOR_KIND = "none";
```

Select **Simulate**. The terminal shows `Distance: 0.0 meters`. Select **Check**.

When the check has passed, set `SENSOR_KIND` back to `"pretend"`, so the robot ends the lesson with a sensor.

```links
switch: code src/main/java/first/robot/Robot.java switch (Constants.SENSOR_KIND)
setting: code src/main/java/first/robot/Constants.java public static final String SENSOR_KIND
```
