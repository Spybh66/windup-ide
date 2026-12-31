# One variable, either sensor

An interface is a type, like a class. A variable of that type can hold an object of **any** class that implements
the interface.

Open `Robot.java`. Add two `import` lines next to [the one for the pretend sensor][import]:

```java
import first.robot.sensors.DistanceSensor;
import first.robot.sensors.RealDistanceSensor;
```

Then find this line in the `public Robot()` block:

```java
PretendDistanceSensor sensor = new PretendDistanceSensor();
```

and change it to:

```java
DistanceSensor sensor = new RealDistanceSensor();
```

The variable's type is now the interface. The object in it is a `RealDistanceSensor`.

[The print line under it][print] has not changed at all. It calls `sensor.getMeters()`, and that works for anything that
keeps the `DistanceSensor` promise. Keep the import of `PretendDistanceSensor`. The next lesson uses it again.

Select **Simulate**. The terminal shows `Distance: 1.2 meters`. Select **Check**.

```links
import: code src/main/java/first/robot/Robot.java import first.robot.sensors.PretendDistanceSensor;
print: code src/main/java/first/robot/Robot.java System.out.println("Distance: " + sensor.getMeters() + " meters");
```
