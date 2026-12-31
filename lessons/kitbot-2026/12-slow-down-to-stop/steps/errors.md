# Three errors and a tolerance

Change the inside of the loop in `driveToPose`. Replace the lines from the `// How far` comment down to the `}`
that closes the `if` with these:

```java
// How far there is still to go, in meters along the field and in radians of turning
double xError = target.getX() - pose.getX();
double yError = target.getY() - pose.getY();
double headingError = target.getRotation().minus(pose.getRotation()).getRadians();

boolean atPosition = Math.hypot(xError, yError) < POSITION_TOLERANCE_METERS;
boolean atHeading = Math.abs(headingError) < HEADING_TOLERANCE_RADIANS;
if (atPosition && atHeading) {
  break;
}
```

There are three errors: along the field, across the field, and in heading.

`target.getRotation().minus(pose.getRotation())` is the [turn from the robot's heading to the
target's][heading]. Asking for it this way, and not subtracting two numbers of degrees, always gives the short
way round.

`Math.hypot(xError, yError)` is the [straight-line distance to the target][distance], worked out from the two
errors. `Math.abs` removes a minus sign, because being 2 degrees off to either side is equally off.

`atPosition` and `atHeading` are `boolean` values, true or false. `&&` means "and": the loop ends [only when both
are true][both].

Select **Check**. The command still drives at one speed. That is the next step.

```links
heading: code src/main/java/first/robot/commands/DriveCommands.java double headingError = target.getRotation().minus(pose.getRotation()).getRadians();
distance: code src/main/java/first/robot/commands/DriveCommands.java Math.hypot(xError, yError)
both: code src/main/java/first/robot/commands/DriveCommands.java if (atPosition && atHeading)
```
