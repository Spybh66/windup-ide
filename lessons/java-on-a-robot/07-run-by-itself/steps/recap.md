# What you learned

Your robot now does something useful with nobody driving it. You used:

- **Autonomous**: the part of a match where robots run without drivers.
- **`autonomousStart` and `autonomousPeriodic`**: one runs once when the mode begins, the other 50 times a second.
- **`Timer`**: a stopwatch. `restart()` zeroes and starts it, and `get()` gives back the seconds passed.
- **Comparisons**: `timer.get() < 2.0` is a `boolean`, so it can be the condition of an `if`.

Real autonomous routines are this same idea repeated: drive for a while, turn, score, stop. Later you will replace
"for two seconds" with "until the robot has gone two meters", which is far more reliable.
