# Which command wins

On your KitBot, two buttons for one mechanism had a simple rule: the one pressed last wins. That is true when both
commands have the same **priority**.

Near its end, `aimedShot` has this line:

```java
.withPriority(SHOT_PRIORITY)
```

[`SHOT_PRIORITY`][number] is one more than the priority every command has by default. A command cannot take a mechanism
away from a command with a higher priority. It does not start at all.

This matters in a match. A driver who touches another button in the middle of a shot should not lose the shot.

Only commands that share a mechanism compete. A command for the intake alone still starts during a shot, because the
shot does not use the intake.

Look at [`unjam`][unjam], then answer the question and select **Check**.

```links
number: code perry/frc/robot/RobotContainer.java private static final int SHOT_PRIORITY
unjam: code perry/frc/robot/RobotContainer.java private Command unjam()
```
