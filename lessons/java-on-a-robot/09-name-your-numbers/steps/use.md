# Use a constant from another file

Inside `Battery`, [the name `LOW_VOLTS`][inside] was enough. From another file, write the class name, a dot, and the
constant's name.

Open `Robot.java` and find [the `toSeconds` method][seconds]. Change its `return` line to:

```java
return loopCount / Constants.LOOPS_PER_SECOND;
```

No object was made with `new` here. A `static` value belongs to the class, so the class name is all that is needed
to reach it.

Select **Simulate**. The program prints what it printed before, including `75 loops in seconds: 1.5`. The line it
comes from now says what the number means. Select **Check**.

```links
inside: code src/main/java/first/robot/Battery.java return volts < LOW_VOLTS;
seconds: code src/main/java/first/robot/Robot.java public double toSeconds(int loopCount)
```
