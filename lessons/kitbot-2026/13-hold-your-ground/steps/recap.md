# What you learned

The driver can lock the robot in place. You used:

- **X stance**: four wheels turned so the robot cannot roll in any direction.
- **A command with nothing to undo**: no `whenCanceled` is needed when the next command sets everything it uses.
- **A command that blocks the default**: while a button's command holds the drive, the sticks are ignored.
- `faceRight`: one more button, bound the same way as the others.

The robot can drive, launch and stand its ground. Next, it does two of those at once.
