# One thing at a time

Something odd happens in a match. You open the log and see volts going up and down. What was the robot trying to
do at that moment? You have to work it out from the numbers.

A **state** is a name for what a mechanism is doing at one moment. Your fuel mechanism is always in one of five:

- idle: doing nothing
- intaking: picking fuel up
- ready: holding fuel, with the launcher turning
- launching: throwing fuel out
- ejecting: pushing fuel back out the way it came

Names help twice. The log says in one word what the robot was doing, and you get a place to decide what happens
between commands.

Your commands keep these states apart already, because only one fuel command runs at a time. The state gives
each of them a name.

This lesson continues from the last one. If you skipped it, select **Start with this lesson's code** first.
