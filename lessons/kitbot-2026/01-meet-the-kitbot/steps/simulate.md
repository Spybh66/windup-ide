# Start the simulator

Select **Simulate**. The project builds and the robot program starts.

Nothing moves yet, and that is correct. The program starts logging, makes an empty `RobotContainer`, and runs a
scheduler that has no commands.

Everything from here on is added to that frame:

- `Robot` stays almost as it is.
- `RobotContainer` gets the mechanisms and the button jobs.
- Each mechanism gets a folder of its own.
