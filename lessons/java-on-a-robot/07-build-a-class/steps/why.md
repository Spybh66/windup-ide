# One file is not enough

`Robot.java` now knows about greetings, batteries, seconds and loops. A real robot program has thousands of lines.
Nobody keeps them in one file.

Java programs are split into **classes**. A class describes one kind of thing: what it remembers and what it can
do.

- What it remembers is stored in variables that belong to the class. They are called **fields**.
- What it can do is written as methods.

`Robot` is a class. `int loops = 0;` is one of its fields, and `sayReady` is one of its methods.

In this lesson you will write a second class, `Battery`, in a file of its own. It will remember a voltage and
answer whether that voltage is low.

This lesson continues from the last one. If you skipped it, select **Start with this lesson's code** first.
