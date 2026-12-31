# A command that runs a command

In `RobotContainer.java`, add two imports. The first goes at the very top, after the `package` line, with an
empty line under it:

```java
import static org.wpilib.units.Units.Seconds;
```

The second goes just above the `CommandGamepad` import:

```java
import org.wpilib.command3.Command;
```

Then add this method at the end of the class, before the last `}`:

```java
/** Drives forward to the launching spot, then launches the fuel the robot starts with. */
public Command getAutonomousCommand() {
  return Command.noRequirements(
          c -> {
            c.await(
                DriveCommands.joystickDrive(drive, () -> 0.5, () -> 0.0, () -> 0.0).withTimeout(Seconds.of(1.0)));
          })
      .named("Drive And Launch");
}
```

`Command.noRequirements(...)` makes a command that belongs to no mechanism. This routine uses the drive and the
fuel mechanism one after the other, so it does not belong to either.

`c.await(command)` starts another command and waits here until that command ends. The statement is long, so it
is written over two lines.

The command it waits for is your `joystickDrive`. There are no sticks in autonomous, so the three suppliers give
fixed numbers: half speed forward, no slide, no turn. Robot-relative is the right choice here: "forward" should
be the way the robot was placed on the field.

[`joystickDrive`][drive] loops until it is canceled. `.withTimeout(Seconds.of(1.0))` wraps it in a command that
cancels it after one second.

```links
drive: code src/main/java/first/robot/commands/DriveCommands.java public static Command joystickDrive(
```
