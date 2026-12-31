# What you learned

The driver's sticks mean the same thing whichever way the robot faces. You used:

- **Robot-relative and field-relative**: speeds measured from the robot's front, or from the field.
- `toRobotRelative(heading)`: turns field speeds into the robot speeds the drive wants.
- **Deadband**: values close to zero count as zero. `MathUtil.applyDeadband` does it.
- **The pose as an input to a command**: the command reads the heading every loop.

The driver can go anywhere. Next, back to the fuel mechanism, for a command that does several things in order.
