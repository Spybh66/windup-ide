# What you learned

You found your way through a program you had never seen. You used:

- **One trail at a time**: start at something the robot does, and leave the other details for later.
- **Folders first**: `subsystems` for mechanisms, `commands` for work that joins them, `lib` for code any robot can use.
- `c.fork(...)`: start commands and go on. They are canceled when the command that forked them ends.
- **Priority**: a command cannot take a mechanism from a command that outranks it.
- **Conditions as triggers**: `readyToShootAtCurrentTarget` is a trigger with no button.
- **Current control** and **units**: `Amps.of(40)` says how hard to push.
- **Actuators**: the team library's motor for any mechanism, in place of an interface for each one.

To read all of Perry's program, open `github.com/WHS-FRC-3467/Skip-5.16-Offseason-Perry` and choose the branch
`wpilib-2027.1-beta-port`. It may have changed since these files were copied.

Good trails to follow next: the left trigger, which runs the intake, and the right bumper, which aims without
shooting. At a team meeting, pick a button, follow it, and explain it to someone.
