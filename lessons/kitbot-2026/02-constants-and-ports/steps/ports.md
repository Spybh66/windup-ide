# Motor IDs

The KitBot's motor controllers are wired together on one cable, called the **CAN bus**. Each controller has an ID
number so the program can tell them apart. The ID is set on the device, and the code must use the same one.

Select **Add the file for me**. `Ports.java` opens. It has the IDs of the four drive motors.

Add the two fuel motors at the end of the class, before the last `}`:

```java
public static final int LAUNCHER = 5;
public static final int FEEDER = 6;
```

When a motor is moved to another ID on the real robot, this file is the only one that has to change.

Both files have a line such as `private Ports() {}`. It stops anyone from making a `Ports` object, because a class
that only holds constants never needs one.
