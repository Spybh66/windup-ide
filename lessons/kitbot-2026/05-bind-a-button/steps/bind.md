# Bind the intake

`RobotContainer` has a method named [`configureBindings`][bindings] with an empty block. Put each line in the block
on a line of its own, and add the first binding:

```java
private void configureBindings() {
  driver.leftBumper().whileTrue(fuel.intake());
}
```

Read it in three parts:

- `driver.leftBumper()` is a **trigger**: something that is either true or false at any moment. This one is true
  while the left bumper is held.
- `fuel.intake()` builds the command you wrote in the last lesson.
- `whileTrue(...)` ties them together. The command starts when the trigger becomes true and is canceled when it
  becomes false.

This line runs once, when the robot turns on. It does not check the button. It tells the scheduler what to watch
for, and the scheduler checks the button on every loop.

Now try it:

1. Select **Simulate**, then **Enable teleop**.
2. Select **Use the keyboard as a gamepad**. The **O** key is the left bumper.
3. Click on this text, hold **O** for a second, then let go.
4. Select **Check**.

```visual live-rollers
description: The fuel mechanism of your running program from the side. The rollers turn as your code turns them, with the volts and the speed of each motor below.
```

While the key is held, the launcher gets 10 volts and the feeder gets -12. Both go back to 0 when you let go. Watch it
in the drawing.

```links
bindings: code src/main/java/first/robot/RobotContainer.java private void configureBindings()
```
