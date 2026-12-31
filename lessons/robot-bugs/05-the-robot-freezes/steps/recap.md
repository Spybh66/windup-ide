# What you learned

A `while` loop waited for something that could only change after the loop was over. On a real robot the motors keep
their last value or are cut off by a safety timer, and neither is what the driver wants.

You can use:

- **Everything stops at once**: look for a line the program is stuck on.
- **No waiting in a periodic method**: no `while` that waits for a button or a sensor, and no sleeping.
- `if` asks once each round, and the rounds come 50 times each second.

In commands v3 a `while` loop is fine, because `yield()` ends the round and comes back to the same place in the next
one. A loop in a command without `yield()` freezes the robot in the same way as this one.
