# What you learned

The bug was one extra word. `PWMSparkMax intakeMotor = ...` in the constructor made a second variable with the same name,
and the first one stayed `null`. Programmers call this **shadowing**.

You can use:

- **Cause the bug first**, so you can tell when it is gone.
- **Stack trace**: the first line says what went wrong, and the first line with your own file says where.
- **NullPointerException**: a variable that should hold an object holds none. Look for where it should get one.
- **The crash and the mistake** can be in different places.

To keep this one away, write `final` in front of a variable that gets its value once. With
`private final PWMSparkMax intakeMotor;` the program with the bug does not build, and the compiler finds it for you.
