# Why the code does not talk to motors directly

Your program has to run in two places: on the real KitBot, with real motors, and here in the simulator, where
there are none. The handed-out drive code already copes with that. In this lesson you see how, by doing the same
for the fuel rollers.

The code that decides what the robot does should be the same in both. "Run the intake while the button is held"
does not depend on what kind of motor turns the roller.

So the program is split into two layers:

- The **mechanism** decides what should happen.
- The **hardware layer** makes it happen, on whatever is really there.

This lesson is about the hardware layer for a roller. You will read more than you type.

This lesson continues from the last one. If you skipped it, select **Start with this lesson's code** first.
