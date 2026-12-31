# Write the command

Add this method at the end of `DriveCommands.java`, after `driveToPose`:

```java
/** Stops and turns the wheels into an X, so the robot is hard to push. Runs until it is cancelled. */
public static Command stopWithX(Drive drive) {
  return drive
      .run(
          c -> {
            drive.stopWithX();
            c.park();
          })
      .named("Stop With X");
}
```

It has the shape of your first command, [the intake][intake]: do one thing, then park until canceled.

It has no `whenCanceled`. When this command is canceled there is nothing to switch off: the robot is already
stopped. The next command that drives will point the wheels where it needs them.

The command belongs to the drive, so while it runs, the default command does not. The sticks do nothing until
the button is let go.

```links
intake: code src/main/java/first/robot/subsystems/fuel/Fuel.java public Command intake()
```
