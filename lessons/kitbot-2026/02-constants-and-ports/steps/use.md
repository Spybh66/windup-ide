# Use a constant

To read a constant from another file, write the class name, a dot, and the constant's name.

Open `Robot.java` and find this line:

```java
super(0.02);
```

`super(...)` hands a value to `LoggedRobot`, the class that `Robot` extends. The value is how long one loop takes,
in seconds. `0.02` is a bare number. Give it its name:

```java
super(Constants.LOOP_PERIOD_SECONDS);
```

The program does exactly what it did. The line reads better, and every other file that needs the loop time can
use the same name.
