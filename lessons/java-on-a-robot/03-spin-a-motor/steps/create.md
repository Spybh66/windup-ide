# Make a motor object

WPILib, the library every FRC robot uses, has ready-made code for each kind of motor controller. Code that someone
else wrote has to be **imported** before a file can use it.

Add this line near the top of `Robot.java`, with the other `import` lines:

```java
import org.wpilib.drivers.motor.PWMSparkMax;
```

Then add this line right after `public class Robot extends TimedRobot {`:

```java
PWMSparkMax motor = new PWMSparkMax(0);
```

It looks like the variable from the last lesson, and it is one:

- `PWMSparkMax` is the type. A type that comes from a library is called a **class**.
- `motor` is the name you chose.
- `new PWMSparkMax(0)` makes a new **object** of that class. The `0` is the port.

An `int` holds one number. An object holds more, and it can **do** things, which is the next step.
