# Call a method of the object

To call a method of an object, write the variable, a dot, and the method.

Add this line under the one that makes the battery:

```java
System.out.println("Main battery low: " + battery.isLow());
```

`battery.isLow()` runs [the `isLow` method][low] of that one object, with that object's `volts`.

You have written dots like this since the first lesson. In `System.out.println(...)`, `System.out` is an object and
`println` is one of its methods.

The object keeps its field to itself. If `Robot.java` tried to read `battery.volts`, the build would fail, because
[the field is `private`][field]. Asking `battery.isLow()` is allowed, because the method is `public`.

Select **Simulate**. The terminal shows `Main battery low: true`. Select **Check**.

```links
low: code src/main/java/first/robot/Battery.java public boolean isLow()
field: code src/main/java/first/robot/Battery.java private double volts;
```
