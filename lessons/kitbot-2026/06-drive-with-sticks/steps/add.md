# A file for the drive commands

The fuel commands are methods of the `Fuel` class, because you wrote `Fuel`. You do not edit `Drive`, so the
commands that move the drive go in a class of your own.

Select **Add the file for me**. `DriveCommands.java` opens, in a new folder named `commands`. It has imports, a
comment and an empty class.

Each command you add here will be a `static` method that takes the drive as its first parameter:

```java
public static Command joystickDrive(Drive drive, ...)
```

`static` means the method belongs to the class, so no `DriveCommands` object is ever made. The method is called
as `DriveCommands.joystickDrive(...)`.

These are the methods of the handed-out `Drive` that your commands will call:

- [`drive.runVelocity(velocities)`][run]: go at these three speeds.
- [`drive.stop()`][stop]: stop.
- [`drive.getMaxLinearSpeedMetersPerSec()`][linear]: the fastest the robot can drive.
- [`drive.getMaxAngularSpeedRadPerSec()`][angular]: the fastest the robot can spin.
- `drive.run(...)`: make a command that belongs to the drive, as `this.run(...)` did inside `Fuel`.

Select **Check** to make sure the project builds with the new file.

```links
run: code src/main/java/frc/robot/subsystems/drive/Drive.java public void runVelocity(ChassisVelocities speeds)
stop: code src/main/java/frc/robot/subsystems/drive/Drive.java public void stop()
linear: code src/main/java/frc/robot/subsystems/drive/Drive.java public double getMaxLinearSpeedMetersPerSec()
angular: code src/main/java/frc/robot/subsystems/drive/Drive.java public double getMaxAngularSpeedRadPerSec()
```
