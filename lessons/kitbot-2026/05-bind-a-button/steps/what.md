# From a button to a command

`Fuel` can build an intake command, and nothing asks it to. No `Fuel` object even exists yet: the class is only a
description.

Two things are missing:

- Something has to make the fuel mechanism.
- Something has to say "while this button is held, run that command".

Both belong in `RobotContainer`. Tying a button to a command is called a **binding**.

This lesson continues from the last one. If you skipped it, select **Start with this lesson's code** first.
