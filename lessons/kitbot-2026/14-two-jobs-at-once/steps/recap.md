# What you learned

Your robot gets ready while it drives. You can use:

- `c.awaitAny(...)`: a race that ends when the first command ends.
- **Canceling the loser**: the commands still running in a race are stopped, and their `whenCanceled` runs.
- `c.awaitAll(...)`: wait until every command has ended.
- `Command.parallel(...)`: two mechanisms in one command, for one button.
- **A time limit on a drive**: a blocked robot goes on with the routine.

The launcher gets a number of volts and a second of waiting, and nothing asks how fast it really turns. That is
next.
