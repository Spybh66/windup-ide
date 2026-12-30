# Classes and objects

A class is only a description. To get something that works, the program makes an **object** from the class with
the word `new`. One class can make many objects, the way one drawing of a wheel can make six wheels.

Find this line in the `Robot()` block:

```java
container = new RobotContainer();
```

`new RobotContainer()` makes an object from the class `RobotContainer`. The `=` puts it in the variable
`container`, which is declared near the top of the class:

```java
private final RobotContainer container;
```

The type of this variable is not `int`. It is `RobotContainer`: a variable can hold an object, and its type is
the object's class.

`RobotContainer` is a class in this project. Select **Show the file** to see it. It is nearly empty. Over the next
lessons it becomes the place where the robot's mechanisms are built and the driver's buttons are given jobs.
