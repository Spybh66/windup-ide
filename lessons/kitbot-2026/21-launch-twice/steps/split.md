# Give each routine a name

You are about to have two autonomous routines. Each one needs its own method with its own name, so that one line
can say which of them runs.

In `RobotContainer.java`, find the line [`public Command getAutonomousCommand() {`][auto]. Replace that one line with
this, and leave everything inside the method as it is:

```java
private Command driveAndLaunch() {
```

Then add this method above the comment of `driveAndLaunch`:

```java
/** The routine that runs in autonomous. */
public Command getAutonomousCommand() {
  return driveAndLaunch();
}
```

`Robot` calls `getAutonomousCommand` as before and does not notice any difference. `private` means that only the
code in this class can use a method.

Make sure that only one method is named `getAutonomousCommand`. Two methods with the same name and the same
inputs do not build.

```links
auto: code src/main/java/first/robot/RobotContainer.java public Command getAutonomousCommand() {
```
