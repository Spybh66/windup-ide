# What you learned

The robot drives to a mark and stops on it. You used:

- **Error**: the target minus where the mechanism is.
- **Proportional control**: an output that is the error times a constant, kP.
- **Tolerance**: how close counts as there.
- **`Math.abs`**: a number with its minus sign removed.
- **`Math.clamp`**: a number held between two limits.
- **Tuning**: trying values of kP and reading the log to pick one.

The same loop, with other numbers, holds an arm at an angle and a launcher at a speed. One lesson is left: the
real robot.
