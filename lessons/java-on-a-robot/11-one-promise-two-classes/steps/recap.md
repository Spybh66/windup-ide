# What you learned

One line of `Robot.java` decides which sensor the robot has, and no other line cares. You used:

- **Interface**: a list of methods that a class promises to have, without their bodies.
- `implements`: a class signing up to keep an interface's promises.
- `@Override`: marks a method that keeps such a promise.
- **An interface as a type**: a `DistanceSensor` variable can hold a pretend sensor or a real one.

The KitBot program is built this way. Every motor is reached through an interface, with one class for the simulator
and one for the real robot.

Changing sensors still means editing the line that makes the object. In the next lesson one setting picks the
class.
