# From a number to a routine

A number does nothing by itself. `getAutonomousCommand` has to turn it into a routine.

In `RobotContainer.java`, replace the whole [`getAutonomousCommand`][auto] method, with its comment, by these two
methods:

```java
/** Builds the routine that is picked on the dashboard now. */
public Command getAutonomousCommand() {
  int choice = (int) autoChoice.get();
  Command routine =
      switch (choice) {
        case 2 -> launchTwice();
        case 3 -> doNothing();
        default -> driveAndLaunch();
      };

  Logger.recordOutput("Auto/Chosen", routine.name());
  return routine;
}

/** For a match where the robot should stay out of the way. */
private Command doNothing() {
  return Command.noRequirements(c -> {}).named("Do Nothing");
}
```

`(int)` turns a number with a decimal point into a whole number by dropping what comes after the point. The
`switch` compares whole numbers.

The `switch` gives back the routine on the line that matches. `default` catches 1 and also every number nobody
thought of, so a typing mistake still gives a routine that works. Keep the `;` after the closing brace of the
`switch`.

Doing nothing is a real choice. It is for a match where a partner needs the space.

```links
auto: code src/main/java/first/robot/RobotContainer.java public Command getAutonomousCommand() {
```
