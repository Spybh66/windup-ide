# What you learned

The KitBot has an autonomous routine. You used:

- **Autonomous**: the part of a match where the robot runs with no driver.
- **`Command.noRequirements`**: a command that belongs to no mechanism and runs other commands.
- **`c.await(command)`**: start a command and wait here until it ends.
- **`withTimeout`**: cancel a command after a length of time.
- **`autonomousStart` and `autonomousEnd`**: methods the robot library calls when autonomous begins and ends.
- **`null`**: what a variable for an object holds before anything is put in it.

The routine drives for a time. How far the robot gets depends on the battery, the carpet and the weight of the
robot. Next, it drives a distance.
