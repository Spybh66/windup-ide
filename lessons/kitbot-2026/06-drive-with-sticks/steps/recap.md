# What you learned

You commanded the swerve drive. You used:

- **Three speeds**: forward, left and turn, packed in a `ChassisVelocities` object.
- `drive.runVelocity(...)`: the one call that moves the handed-out drive.
- **A class of commands**: `static` methods that take the drive as a parameter, for a mechanism you do not edit.
- **Supplier**: an object that gives a value each time it is asked. `() -> value` writes one as a lambda.
- `c.yield()`: stop here for this loop of the robot, and carry on from here on the next one.
- **Default command**: what a mechanism does when no other command is using it.
- **Scaling**: a constant that holds the robot to a share of its top speed.

Next, you will see the robot move across a field.
