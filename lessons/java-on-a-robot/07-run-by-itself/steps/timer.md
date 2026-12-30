# Make a timer

WPILib has a stopwatch class called `Timer`.

Add this line with the other `import` lines:

```java
import org.wpilib.system.Timer;
```

Then add this line with the motor and the gamepad:

```java
Timer timer = new Timer();
```

There is nothing in the brackets this time. A motor needs to know its port. A stopwatch needs nothing to exist.

A new `Timer` is stopped and reads zero, like a stopwatch nobody has pressed.
