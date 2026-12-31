# Which one to use

You have four ways to put commands together. Choose by asking what should happen when one of them ends.

- `c.await(a)`: one thing after the other. The next line waits until `a` has ended.
- `c.awaitAny(a, b)`: the first to end decides. The other is canceled.
- `c.awaitAll(a, b)`: both must end before the routine goes on.
- `Command.parallel(a, b)`: one command that runs both, for when you need a command to give to a button.

One rule covers all of them: two commands of one mechanism can never run side by side. A mechanism does one thing
at a time, so `Command.parallel(fuel.intake(), fuel.launch())` is refused with an error.

The lines in this step are examples. There is nothing to type. Answer the two questions, then select **Check**.
