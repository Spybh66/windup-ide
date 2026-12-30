# Find the reason

The crash is where the program noticed the problem. The mistake itself is often somewhere else.

The line that crashed uses `intakeMotor`. So ask: where does `intakeMotor` get its value? Read `Robot.java` from the
top and look at every line with the word `intakeMotor` in it.

Change the code so that `intakeMotor` holds a motor controller. Then try it:

1. Select **Simulate**, then **Enable teleop**.
2. Select **Use the keyboard as a gamepad**.
3. Click on this text, hold **O** for a second, then let go. That is the left bumper.
4. Select **Check**.
