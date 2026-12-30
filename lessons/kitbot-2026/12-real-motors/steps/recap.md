# What you built

You have written the program for the 2026 KitBot. Look at what the project holds:

- **`Robot`** starts logging, builds the container, runs the scheduler and starts the autonomous routine.
- **`RobotContainer`** builds the mechanisms, binds the driver's controls and makes the routine.
- **`Constants`** and **`Ports`** name the numbers of the whole robot.
- **`subsystems/fuel`** and **`subsystems/drive`** each hold a mechanism with its commands, its constants, its
  hardware interface and a simulated version of the hardware.

And the ideas, each of which you will meet on any competition robot:

- **Mechanisms and commands**, run by a scheduler, one command per mechanism.
- **Coroutines**: commands that read from top to bottom, with `park`, `wait`, `yield` and `await`.
- **Bindings and default commands** to connect a driver to the robot.
- **A hardware layer** behind an interface, so the same code runs in the simulator and on the robot.
- **Logging** of every input and output, to see what the robot really did.
- **Proportional control** to reach a target and stop on it.

This is the layout our team uses for its competition code. From here, the best next step is to change things:
tune the launcher volts, add a button that drives slowly, write a second autonomous routine.
