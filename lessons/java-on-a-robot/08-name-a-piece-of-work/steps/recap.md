# What you learned

The intake's behavior now lives in exactly one place. You used:

- **Methods**: a named piece of work, written once and called from anywhere in the class.
- **Signatures**: `public void runIntake(boolean on)` gives the name, what goes in and what comes back.
- **Parameters**: values handed to a method. The caller's name for a value and the parameter's name are separate.
- **`void`**: the return type of a method that gives nothing back.
- **Don't repeat yourself**: to run the intake at `0.7`, you now change one number.

Try it: change `0.5` in `runIntake` and run both modes again. Both follow.

Larger robots take this one step further and move each mechanism into a class of its own. FRC calls those
**subsystems**.
