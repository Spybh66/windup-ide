# The Drive mechanism

Select all four **Add the file for me** buttons. A new folder, `subsystems/drive`, gets four files. They follow
the same plan as the fuel mechanism:

- `DriveIO.java` is the interface of the hardware layer. Its `setVolts` takes two numbers, left and right. Its
  inputs report how far each side has rolled, how fast, and which way the robot faces.
- `DriveIOSim.java` is the simulated drivetrain. It uses a class from the robot library that already knows the
  KitBot's motors, gears and wheels.
- `DriveConstants.java` has the drive's numbers and a `get` method that builds it.
- `Drive.java` is the mechanism. It has a constructor, `periodic` and `stop`, and no commands yet.

`Drive.java` also has a variable named `odometry`. Leave it for the next lesson.

Select **Check** to make sure the project builds with the new files.
