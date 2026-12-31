# Robots make decisions

So far your program does the same thing every time it runs. A real robot has to **decide**: stop the arm when it is
all the way up, launch only when the wheel is fast enough, warn the drivers when the battery is nearly empty.

A decision starts with a question that has only two answers, yes or no. Java writes the two answers as `true` and
`false`.

In this lesson the robot looks at its battery voltage and decides what to tell the drivers. A charged robot battery
reads a little above 12.5 volts. Below about 12 volts it is time to swap it.

The voltage is a number you type in. Nothing in this track needs a real battery, a motor or a controller: every
result shows up as a line in the terminal.

This lesson continues from the last one. If you skipped it, select **Start with this lesson's code** first.
