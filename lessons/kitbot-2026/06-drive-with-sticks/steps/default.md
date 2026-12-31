# Make it the default command

The intake runs while a button is held. Driving is different: it should run all the time, unless something else
needs the drive. A mechanism's **default command** is the one the scheduler runs whenever no other command is
using that mechanism.

In `RobotContainer.java`, add an import above the fuel ones:

```java
import first.robot.commands.DriveCommands;
```

Then add this at the top of the block of [`configureBindings`][bindings]:

```java
// Pushing a stick forward or to the left gives a negative number, so all three are flipped
drive.setDefaultCommand(
    DriveCommands.joystickDrive(
        drive, () -> -driver.getLeftY(), () -> -driver.getLeftX(), () -> -driver.getRightX()));
```

Each lambda is a supplier. The left stick gives forward and left, and the right stick gives the turn.

The minus signs are there because of how controllers report. Pushing a stick away from you gives -1, not 1, and
pushing it to the left gives -1 too. The `-` in front flips each one to match what the drive expects.

Now drive it:

1. Select **Simulate**, then **Enable teleop**.
2. Select **Use the keyboard as a gamepad**. **W** pushes the left stick forward.
3. Click on this text and hold **W** for a second.
4. Select **Check**.

The check passes when the robot has gone faster than 2 meters per second. The drive logs its speed as a negative
number while it moves, so the check looks for a speed under -2.

```links
bindings: code src/main/java/first/robot/RobotContainer.java private void configureBindings()
```
