# What you built

You have written the program for a swerve KitBot. Look at what the project holds:

- `Robot` starts logging, saves the log in a file, builds the container, runs the scheduler, logs the pose and
  starts the autonomous routine.
- `RobotContainer` builds the mechanisms, binds the driver's controls, and makes the autonomous routines and the
  choice between them.
- `Constants`, `Ports` and `FieldConstants` name the numbers of the whole robot and the places on the field.
- `commands/DriveCommands` holds the five commands that move the drive.
- `subsystems/fuel` holds the fuel mechanism with its states and commands, its constants, the hardware interfaces
  of its rollers and its sensor, and the simulated and real classes behind them.
- The `frc` folder holds the team's swerve drive, which you commanded and did not have to write.

In this lesson you met:

- **Vendor library**: a library from a parts maker, listed by a file in `vendordeps`.
- **Request** and **status signal**: an order to a TalonFX, and a value it reports.
- **Tuner constants**: the measured numbers that describe one built robot.

And the ideas of the whole track, each of which you will meet on any competition robot:

- **Mechanisms and commands**, run by a scheduler, one command per mechanism.
- **Coroutines**: commands that read from top to bottom, with park, wait, yield and await, and races between them.
- **Bindings and default commands** to connect a driver to the robot.
- **Three speeds** to command a swerve drive, measured from the robot or from the field.
- **A hardware layer** behind an interface, so the same code runs in the simulator and on the robot.
- **Logging** of every input and output, to see what the robot really did.
- **Proportional control** to reach a place, a heading or a speed.
- **Tunable numbers and graphs** to find good values by measuring.

This is the layout our team uses for its competition code. From here, the best next step is to change things:
tune the launcher speed, add a button that drives slowly, write a third autonomous routine.
