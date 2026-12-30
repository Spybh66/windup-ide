# A new class arrives

The robot gets a sensor that measures the distance to whatever is in front of it. The simulator has no such sensor,
so the class is a pretend one that always measures 2.5 meters.

Select **Add the file for me**. `PretendDistanceSensor.java` appears next to `Robot.java`. Read it: it is a class
with one method, `getMeters`, which returns a `double`. It has no constructor. A class without one can still be
made with `new` and empty brackets.

Now use it. In `Robot.java`, add two lines at the end of the `public Robot()` block:

```java
PretendDistanceSensor sensor = new PretendDistanceSensor();
System.out.println("Distance: " + sensor.getMeters() + " meters");
```

No `import` is needed, because the new class is in the same package as `Robot`.

Select **Simulate**. The terminal shows `Distance: 2.5 meters`. Select **Check**.
