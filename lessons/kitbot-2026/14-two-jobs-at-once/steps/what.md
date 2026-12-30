# Waiting wastes a match

Autonomous is short, so every second counts. Your routine drives to the launching spot, stops, and only then
starts the launcher. The launcher spends its second of spin up while the robot stands still.

It does not have to. Driving uses the drive, and launching uses the fuel mechanism. Each has its own command, and
two commands that use different mechanisms can run at the same time.

In this lesson you will use two tools for that:

- A **race**, written `awaitAny`: start several commands, and move on when the first one ends.
- A **parallel** command, written `Command.parallel`: several commands joined into one.

This lesson continues from the last one. If you skipped it, select **Start with this lesson's code** first.
