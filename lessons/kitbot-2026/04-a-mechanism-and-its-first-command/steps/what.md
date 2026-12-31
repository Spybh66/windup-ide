# Mechanisms and commands

The program has a hardware layer that can turn a roller. Nothing decides when to turn it yet.

Two ideas from the robot library do that:

- A **mechanism** is a class for one part of the robot. It owns that part's hardware.
- A **command** is one job a mechanism can do, such as "run the intake". A command starts, runs for a while, and
  ends or is stopped.

The scheduler lets a mechanism run only one command at a time. That rule is what keeps two pieces of code from
fighting over the same motor.

In this lesson you will get the fuel mechanism and write its first command.

This lesson continues from the last one. If you skipped it, select **Start with this lesson's code** first.
