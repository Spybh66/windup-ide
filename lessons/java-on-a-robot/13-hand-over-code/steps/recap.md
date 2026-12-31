# What you learned

You can pass code to a method. You used:

- **Lambda**: `() -> ...`, a piece of code that is handed over as a value and run later.
- `Runnable`: the type of code that takes nothing and gives nothing back. Run it with `run()`.
- `DoubleSupplier`: the type of code that gives back a `double`. Ask it with `getAsDouble()`.
- `() -> 4.2`: a lambda whose code is a single value gives that value back.
- **Method reference**: `this::sayReady` hands over a method that already exists.

A lambda can take parameters too. They go on the left of the arrow: in `c -> { ... }` the code is handed one value,
named `c`. The KitBot's commands are written that way.

That is all the Java this track set out to teach: variables, decisions, methods, loops, classes, objects,
constants, packages, interfaces and lambdas. The next track, **Program the 2026 KitBot**, uses every one of them to
build a real robot program, with motors, a controller and commands. It starts a new project of its own, so open its
first lesson from the lesson list.
