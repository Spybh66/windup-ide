# Add the drive motors

Add two more motors next to the first one:

```java
PWMSparkMax left = new PWMSparkMax(1);
PWMSparkMax right = new PWMSparkMax(2);
```

These are two more **objects** of the same class. Each has its own port and keeps its own throttle. Telling `left`
to do something does nothing to `right`, or to the intake's `motor`.

This is what a class is for: one description of a motor controller, and as many separate motors as the robot has.
