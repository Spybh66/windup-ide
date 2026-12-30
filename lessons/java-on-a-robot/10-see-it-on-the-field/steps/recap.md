# What you learned

Your project now has two classes that work together, and your robot has a position. You used:

- **A class of your own**: `FieldSim` lives in `FieldSim.java`, in your project.
- **Fields**: variables that belong to an object and keep their values between method calls. `x`, `y` and
  `heading` are how the object remembers where the robot is.
- **Objects working together**: `Robot` asks the motors for their throttles and hands them to `field`.
- **One job per class**: `Robot` decides what the robot does. `FieldSim` works out where that takes it.

`FieldSim` reports the position as `Robot/X`, `Robot/Y` and `Robot/Pose`. A **pose** is a position and a heading
together. AdvantageScope can draw a pose on a picture of the field: add a 2D Field tab and drag `Robot/Pose` from
the list on the left onto it.

Try it: open `FieldSim.java` and change `TOP_SPEED`. You are now editing the laws of physics for your robot.
