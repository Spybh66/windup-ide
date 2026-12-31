# Hand over a method you already have

Often the code to hand over is a method that exists already. [`sayReady`][ready] takes nothing and gives nothing back, which
is exactly what a `Runnable` is.

Add this line at the end of the `public Robot()` block:

```java
runTwice(this::sayReady);
```

`this::sayReady` is a **method reference**. `this` means "this object", the robot. The two colons mean "the method
named". Together: "my own `sayReady` method". It does the same as the lambda `() -> sayReady()`, and it is shorter.

Note what is missing: there are no round brackets after `sayReady`. `sayReady()` would call the method right now.
`this::sayReady` hands the method over, to be called later.

A method of another object works the same way. `sensor::getMeters` is a `DoubleSupplier` that asks [the sensor][sensor].

Select **Simulate**. `Robot ready` appears two more times at the end of the output. Select **Check**.

```links
ready: code src/main/java/first/robot/Robot.java public void sayReady()
sensor: code src/main/java/first/robot/Robot.java DistanceSensor sensor =
```
