# Make it the default command

The intake runs while a button is held. Driving is different: it should run all the time, unless something else
needs the drive. A mechanism's **default command** is the one the scheduler runs whenever no other command is
using that mechanism.

In `RobotContainer.java`, add two imports above the fuel ones:

```java
import first.robot.subsystems.drive.Drive;
import first.robot.subsystems.drive.DriveConstants;
```

Add the mechanism above the `fuel` line:

```java
private final Drive drive = DriveConstants.get();
```

Then add this at the top of the block of `configureBindings`:

```java
// Pushing a stick forward gives a negative number, so both sticks are flipped
drive.setDefaultCommand(
    drive.arcade(
        () -> -driver.getLeftY() * DriveConstants.DRIVE_SCALING,
        () -> -driver.getRightX() * DriveConstants.TURN_SCALING));
```

Each lambda is a supplier. The first gives the forward number from the left stick, and the second gives the turn
number from the right stick.

The minus signs are there because of how controllers report. Pushing a stick away from you gives -1, not 1. The
`-` in front flips it, so that forward on the stick is forward for the robot.

`DRIVE_SCALING` is 0.7. Full stick asks for 70 percent of full power, which makes the robot easier to control.

Now drive it:

1. Select **Simulate**, then **Enable teleop**.
2. Select **Use the keyboard as a gamepad**. **W** pushes the left stick forward.
3. Click on this text and hold **W** for a second.
4. Select **Check**.

Both sides get 8.4 volts: 0.7 times 12.
