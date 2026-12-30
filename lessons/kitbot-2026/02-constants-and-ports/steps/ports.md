# Motor IDs

The robot's motor controllers are wired together on a cable called a **CAN bus**. Each device has an ID number so
the program can tell them apart. The ID is set on the device, and the code must use the same one.

The swerve drive uses the IDs 1 to 14: two motors and a sensor in each of the four modules, and one more sensor
for the whole robot. Those are listed with the drive's other numbers, in the handed-out code.

The fuel motors are yours. Select **Add the file for me**. `Ports.java` opens, with the launcher's ID in it.

Add the feeder at the end of the class, before the last `}`:

```java
public static final int FEEDER = 16;
```

When a motor is moved to another ID on the real robot, this file is the only one that has to change.

Both files have a line such as `private Ports() {}`. It stops anyone from making a `Ports` object, because a class
that only holds constants never needs one.
