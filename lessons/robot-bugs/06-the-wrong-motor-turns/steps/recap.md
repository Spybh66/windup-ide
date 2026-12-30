# What you learned

Two numbers were swapped. Every line of `Robot.java` was right, and the robot was still wrong.

You can use:

- **Know what your evidence says**: a logged command is what the program wanted, not what the motor did.
- **Compare with the real thing**: a wiring list, a label on a wire, a wheel you can see turn.
- **One place for each number**: with every port in `Ports.java`, the fix is one line for each motor.

On a real robot, test each motor alone, slowly, and with the wheels off the ground, before anybody drives.

You have found six bugs. The next one will be your own, and the way to it is the same: see it happen, look for
evidence, change one thing.
