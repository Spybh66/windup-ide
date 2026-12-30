# Add a second file

Select **Add the file for me**. A file named `FieldSim.java` appears in the project, next to `Robot.java`, and
opens.

Look through it. Every part is something you have met:

- `public class FieldSim {` starts the class. In Java, a public class lives in a file with the same name.
- `double x = 2.0;` and the lines near it are variables that belong to the object. They hold where the robot is.
  Variables like these are called **fields** (the Java word, nothing to do with the playing field).
- `public void update(double leftThrottle, double rightThrottle)` is a method with two parameters.
- Inside it are an `if`, some arithmetic, and three `Telemetry.log` calls that report the position.

You do not have to follow the arithmetic yet. What matters is the shape: a class is **variables plus the methods
that work on them**, kept together under one name.

Select **Check** to make sure the project still builds with the new file.
