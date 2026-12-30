# Make a variable

Before a variable can be used, Java wants to know two things about it: what **type** of value it holds, and its
**name**. Saying so is called **declaring** the variable.

Add this line near the top of `Robot.java`, right after `public class Robot extends TimedRobot {`:

```java
int loops = 0;
```

- `int` is the type. It is short for integer: a whole number such as 0, 7 or -3.
- `loops` is the name. You choose it. Pick names that say what the value means.
- `= 0` puts the first value in the box.
- `;` ends the statement, as before.

The line is outside every block on purpose. A variable made there lives as long as the robot is on, so every block
in the file can use it.
