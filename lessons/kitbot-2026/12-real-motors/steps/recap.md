# What you built

You have written the program for the 2026 KitBot. Look at what the project holds:

- `Robot` starts logging, builds the container, runs the scheduler and starts the autonomous routine.
- `RobotContainer` builds the mechanisms, binds the driver's controls and makes the routine.
- `Constants` and `Ports` name the numbers of the whole robot.
- `subsystems/fuel` and `subsystems/drive` each hold a mechanism with its commands, its constants, its hardware
  interface, a simulated version of the hardware and a real one.

In this lesson you met:

- **Vendor library**: a library from a parts maker, listed by a file in `vendordeps`.
- **Request**: an order to a TalonFX, kept and reused with a new value each loop.
- **Status signal**: one value a motor reports.
- **Leader and follower**: two motors on one shaft, where one copies the other.
- **Track width**: the distance between the two sides, which must be measured on the real robot.

And the ideas of the whole track, each of which you will meet on any competition robot:

- **Mechanisms and commands**, run by a scheduler, one command per mechanism.
- **Coroutines**: commands that read from top to bottom, with park, wait, yield and await.
- **Bindings and default commands** to connect a driver to the robot.
- **A hardware layer** behind an interface, so the same code runs in the simulator and on the robot.
- **Logging** of every input and output, to see what the robot really did.
- **Proportional control** to reach a target and stop on it.

This is the layout our team uses for its competition code. From here, the best next step is to change things:
tune the launcher volts, add a button that drives slowly, write a second autonomous routine.
