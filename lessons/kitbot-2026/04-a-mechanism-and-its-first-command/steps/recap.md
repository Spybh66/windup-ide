# What you learned

The fuel mechanism can make its first command. You used:

- **Mechanism**: a class for one part of the robot, which runs one command at a time.
- **Command**: one job, built by a method and run later by the scheduler.
- **Constructor**: the block that runs when an object is made.
- **`private`**: only code inside the class may use it.
- **Lambda**: `c -> { ... }`, a block of code passed along as a value.
- **`c.park()`**: wait until the command is stopped.
- **`whenCanceled(this::stop)`**: what to do when the command is stopped.

No button runs the command yet. That is the next lesson.
