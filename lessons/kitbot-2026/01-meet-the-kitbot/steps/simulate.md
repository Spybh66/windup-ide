# Start the simulator

Select **Simulate**. The project builds and the robot program starts.

Nothing moves yet, and that is correct. The program starts logging, builds the drive, and runs a scheduler that
has no commands.

Everything from here on is added to that frame:

- `Robot` stays almost as it is.
- `RobotContainer` gets the fuel mechanism and the button jobs.
- The fuel mechanism gets a folder of its own.
- The commands that move the drive get a file of their own.
