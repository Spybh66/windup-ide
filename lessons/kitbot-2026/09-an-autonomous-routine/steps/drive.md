# A command that runs a command

In `RobotContainer.java`, add two imports. The first goes at the very top, after the `package` line, with an
empty line under it:

```java
import static org.wpilib.units.Units.Seconds;
```

The second goes with the other `org.wpilib` import:

```java
import org.wpilib.command3.Command;
```

Then add this method at the end of the class, before the last `}`:

```java
/** Drives to the launching spot, then launches the fuel the robot starts with. */
public Command getAutonomousCommand() {
  return Command.noRequirements(
          c -> {
            c.await(drive.arcade(() -> 0.5, () -> 0.0).withTimeout(Seconds.of(1.0)));
          })
      .named("Drive And Launch");
}
```

`Command.noRequirements(...)` makes a command that belongs to no mechanism. This routine uses the drive and the
fuel mechanism one after the other, so it does not belong to either.

`c.await(command)` starts another command and waits here until that command ends.

The command it waits for is your arcade drive. A driver's sticks are not part of autonomous, so the two suppliers
give fixed numbers: `() -> 0.5` is half power forward, and `() -> 0.0` is no turn.

Arcade drive loops until it is canceled. `.withTimeout(Seconds.of(1.0))` wraps it in a command that cancels it
after one second.
