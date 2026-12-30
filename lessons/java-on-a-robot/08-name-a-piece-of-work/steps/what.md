# The same code in two places

Look at `teleopPeriodic` and `autonomousPeriodic`. Both have these lines:

```java
motor.setThrottle(0.5);
```

```java
motor.setThrottle(0);
```

Both mean the same thing: run the intake, or stop it. They only differ in **when**.

Suppose the intake should run at `0.7`. You would have to find every copy and change each one. Miss one and the
robot behaves differently in autonomous than in teleop, which is a hard bug to find at a match.

Programmers fix this by giving the work a **name** and writing it once. A named piece of work is a **method**. You
have called many: `setThrottle`, `getLeftY`, `log`. Now you will write one.
