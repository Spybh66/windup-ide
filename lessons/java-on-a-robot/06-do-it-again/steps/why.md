# Doing something again

The robot library already repeats `robotPeriodic` for you, 50 times each second. Sometimes your own code has to
repeat something: count down, check each of four motors, keep going until a distance is reached.

Writing the same line four times works for four. It does not work for four hundred, or for "until it is done".

A **loop** runs a block again and again. Java has two kinds you will see everywhere: `while` and `for`.

This lesson continues from the last one. If you skipped it, select **Start with this lesson's code** first.
