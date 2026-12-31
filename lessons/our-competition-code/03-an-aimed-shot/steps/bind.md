# One button

Open `RobotContainer.java` and add two imports, each in its place in the list:

```java
import first.robot.commands.ShotCommands;
```

```java
import org.wpilib.command3.Trigger;
```

Under the line of `driver`, name the condition for a shot:

```java
// True while a launch would go where it should
private final Trigger shotReady = fuel.launcherReady.and(DriveCommands::facingGoal);
```

`and` makes a trigger that is true while both are true. It takes a trigger or any method that answers yes or no.

In `configureBindings`, replace the line of `rightBumper` with:

```java
// Holding this button aims, waits until the shot is ready and launches
driver
    .rightBumper()
    .whileTrue(
        ShotCommands.aimedShot(
            drive, fuel, () -> -driver.getLeftY(), () -> -driver.getLeftX(), shotReady));
```

**I** still launches without aiming, with the wheels locked. A robot should have a way to score when it does not know
where it is.
