# From the simulator to the robot

Everything you wrote has run in the simulator. The mechanisms, the commands, the bindings and the autonomous
routine are also the code for a real KitBot, as they stand.

One layer is different on a real robot: the hardware layer. The simulator has `RollerIOSim` and `DriveIOSim`. A
real robot needs classes that implement the same two interfaces and talk to real motor controllers.

The KitBot ships with CIM motors on SPARK MAX controllers. Our team builds with **Kraken X60** motors, which have
a controller named **TalonFX** built in. This lesson is for a KitBot refitted with Kraken X60 motors.

In this lesson you will add the real hardware classes and tell the program when to use them.

The simulator keeps using the Sim classes. The TalonFX classes run only on a real robot, so this lesson checks
that your code builds, and the robot in the simulator drives exactly as it did.

This lesson continues from the last one. If you skipped it, select **Start with this lesson's code** first.
