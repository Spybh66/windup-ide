# From the simulator to the robot

Everything you wrote has run in the simulator. The commands, the bindings and the autonomous routines are also
the code for a real robot, as they stand.

One layer is different on a real robot: the hardware layer. In the simulator, the fuel mechanism has two
`RollerIOSim` objects. A real robot needs a class that implements the same interface and talks to a real motor.

The KitBot ships with CIM motors on SPARK MAX controllers. Our team builds with **Kraken X60** motors, which have
a controller named **TalonFX** built in. This lesson is for a KitBot refitted with Kraken motors on swerve
modules.

In this lesson you will add the real roller class, tell the program when to use it, and read where the
handed-out drive keeps its real hardware.

The simulator keeps using the Sim classes. The real classes run only on a real robot, so this lesson checks that
your code builds, and the robot in the simulator drives exactly as it did.

This lesson continues from the last one. If you skipped it, select **Start with this lesson's code** first.
