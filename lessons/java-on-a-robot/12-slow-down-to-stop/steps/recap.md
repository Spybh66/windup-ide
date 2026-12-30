# What you learned

Your robot now eases up to its target and stops on it. You used:

- **Error**: the target minus where you are. `4.0 - field.getX()`.
- **Proportional control**: power is the error times a gain. Far away means fast, close means slow.
- **A gain with a name**: `kP` is one number to change when the robot reacts too slowly or too sharply.
- **Arithmetic doing the work of an `if`**: nothing says "stop". The power reaches zero by itself.

Try it: change `kP` to `0.5` and run autonomous again. The robot takes longer to arrive. Then try `50` and watch
`Robot/X`: the robot never settles, and hops back and forth across the mark. Finding the value that is quick
without being wild is called **tuning**, and teams spend a lot of time on it.

If the error is negative, so is the power: a robot that starts past the mark drives backward to it. The same
four lines handle both directions.
