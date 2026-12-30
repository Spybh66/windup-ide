# The container

Find this line in the `Robot()` block:

```java
container = new RobotContainer();
```

`new RobotContainer()` makes an object from the class `RobotContainer`, and the `=` puts it in the variable
`container`.

Select **Show the file** to see `RobotContainer.java`. It is short. It is the place where the robot's mechanisms
are built and, later, where the driver's buttons are given jobs.

One mechanism is built already:

```java
private final Drive drive = DriveConstants.get();
```

`DriveConstants.get()` is a method of the handed-out code. It builds the whole swerve drive: four modules, eight
motors. In the simulator it builds simulated ones.

The fuel mechanism is missing. You will write it over the next lessons, and add it here.
