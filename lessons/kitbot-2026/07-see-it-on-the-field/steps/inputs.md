# Inputs and outputs

The logging library keeps two kinds of values apart:

- **Inputs** come from the hardware: positions, speeds, volts. `Logger.processInputs` logs them. Your fuel
  mechanism does that, and so does the drive.
- **Outputs** are what the code works out from the inputs. The pose is one. An output is logged with
  `Logger.recordOutput(name, value)`.

The handed-out code already logs the pose as one output named `Odometry/EstimatedPose`. A pose is three numbers
packed together, which is right for drawing the robot on a field.

You will also log the three numbers one by one. Single numbers are easy to read, easy to graph, and they are what
the checks of the next lessons look at.
