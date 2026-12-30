# Read Robot.java

`Robot.java` is where the program starts, as it was in the first two lessons. It has grown a little.

```java
public class Robot extends LoggedRobot {
```

A **class** is a description of one kind of thing: what it remembers and what it can do. This line starts the
class named `Robot`. Everything up to the last `}` of the file belongs to it.

`extends LoggedRobot` means "start from the class `LoggedRobot` and add to it". `LoggedRobot` already knows how to
run a loop 50 times each second and how to keep a record of what the robot does. Your class only adds what is
special about this robot.

```java
public Robot() {
```

This block runs once, when the robot turns on. The three lines inside that start with `Logger` switch on
**logging**: from then on, the robot writes down what it reads and what it does, so you can look at it later.

The project still has a few files from the template whose names start with `Example`. The KitBot does not use
them. Leave them alone.
