# Read a number off it

"It feels quick" cannot be compared with anything. A number can.

The time the launcher takes to get ready is the **spin up time**. Read it off your graph:

1. Zoom in until the launch fills the graph.
2. Point at the moment the target jumps to 70, and read the time there.
3. Point at the moment the feeder volts jump to 9, and read that time.
4. Subtract the first from the second.

With a kP of 0.05 the answer is about 2.0 seconds in the simulator. Write your number down. You compare the next
tries with it.

Then drag `AdvantageKit/Fuel/Launcher/Volts` onto the right axis too. It starts at 12, which is all the battery
has, and then falls as the error shrinks. With a small kP it starts to fall early, long before the launcher is at
speed. The motor is getting less than it could, and that is time you can win back.

The question below uses times from another graph. Answer it, then select **Check**.
