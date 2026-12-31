# One thing at a time

Something odd happens in a match. You open the log and see volts going up and down. What was the robot trying to
do at that moment? You have to work it out from the numbers.

A **state** is a name for what a mechanism is doing at one moment. Your fuel mechanism is always in one of five:

- idle: doing nothing
- intaking: picking fuel up
- ready: holding fuel, with the launcher turning
- launching: throwing fuel out
- ejecting: pushing fuel back out the way it came

```visual command-timeline
description: The states of the fuel mechanism while a robot picks up fuel and launches it. There is one state at every moment. The seconds are an example.
step: Idle, 1, the hopper is empty and both rollers stand still
step: Intaking, 3, the rollers carry fuel into the hopper
step: Ready, 2, the hopper is full and the launcher turns
step: Launching, 3, the fuel is thrown out
step: Idle, 1, the hopper is empty again
```

Names help twice. The log says in one word what the robot was doing, and you get a place to decide what happens
between commands.

Your commands keep these states apart already, because only one fuel command runs at a time. The state gives
each of them a name.

This lesson continues from the last one. If you skipped it, select **Start with this lesson's code** first.
