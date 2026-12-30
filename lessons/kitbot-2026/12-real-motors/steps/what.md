# From the simulator to the robot

Everything you wrote has run in the simulator. The mechanisms, the commands, the bindings and the autonomous
routine are also the code for the real KitBot, as they stand.

One layer is different on a real robot: the hardware layer. The simulator has `RollerIOSim` and `DriveIOSim`. A
real robot needs classes that implement the same two interfaces and talk to real motor controllers.

This lesson shows where the program chooses between the two, and what the real classes look like. It is a
reading lesson. Nothing in it can be tried in the simulator.

This lesson continues from the last one. If you skipped it, select **Start with this lesson's code** first.
