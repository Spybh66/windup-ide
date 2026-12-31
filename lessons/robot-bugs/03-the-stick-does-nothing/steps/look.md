# Ask when, not only what

The motors get what `forward` holds, and `forward` stays 0. So the motors are fine, and the bug is somewhere before
them, where `forward` gets its value. Cutting the search in half like this saves a lot of reading.

The line that reads the stick is correct. Look at **when** it runs:

- `teleopStart` runs once, at the moment teleop is enabled.
- `teleopPeriodic` runs again and again, 50 times each second.
