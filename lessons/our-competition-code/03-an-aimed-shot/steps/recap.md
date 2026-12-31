# What you learned

One button makes a whole shot. You used:

- **Triggers for conditions**: `launcherReady` is true or false, like a button, and `and` joins two of them.
- `c.fork(...)`: start commands and go on. `c.waitUntil(...)`: wait for a condition. `c.await(...)`: start one and stay
  with it.
- **One mechanism, one command**: `launch` took the place of `spinUp` inside the same shot.
- `Command.requiring(...)`: a command for several mechanisms.
- **Priority**: a shot that has started is safe from other buttons.
- **Refactoring**: move shared code into one method without changing what it does.

Open Perry's `aimedShot` again if you did the first lesson. You can read every line of it.

Next, you learn the Java you will meet in other people's team code.
