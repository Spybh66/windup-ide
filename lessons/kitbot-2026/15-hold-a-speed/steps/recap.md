# What you learned

The launcher holds a speed, and the robot feeds it when it is ready. You can use:

- **Open loop and closed loop**: setting volts and hoping, or measuring and correcting.
- **kV as a guess**: the volts that should give the speed, also called **feedforward**.
- **kP as a correction**: extra volts for the error that is left, also called **feedback**.
- **A tolerance**: how close counts as at speed.
- **Waiting for a condition**: feed when the launcher is ready, not after a fixed time.

Is 0.05 a good kP? Trying another value means another build every time. That is next.
