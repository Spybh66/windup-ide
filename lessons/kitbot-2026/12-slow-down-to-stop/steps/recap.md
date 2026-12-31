# What you learned

The robot drives to a pose and stops on it. You used:

- **Proportional control**: an output that is the error times a constant, kP.
- **Three errors at once**: x, y and heading, each with its own speed.
- **Tolerance**: how close counts as there.
- `Math.hypot`: the straight-line distance from two errors.
- `Math.clamp`: a number held between two limits.
- `boolean` and `&&`: two true-or-false answers, and "both of them".
- **Tuning**: trying values of kP and reading the log to pick one.

The same idea, with other numbers, holds an arm at an angle and a launcher at a speed. Next, a short lesson on
standing still.
