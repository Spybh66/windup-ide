# Why teams share code

In the KitBot track you wrote an interface for a roller, a simulated roller and a real one. The next mechanism needs
the same three files again, and so does the one after it. A team that builds a robot every year writes them once.

Our team's are in `frc/lib`, which has been in your project from the start. The swerve drive uses it. In the last
lesson you followed Perry's tower to it.

In this lesson you build your two rollers from the library and delete three files you wrote. The robot does the same
job afterwards. What you gain:

- The motor holds the launcher's speed by itself, faster than your code can.
- Everything the motor reports is logged, with nothing to write.
- The next mechanism takes one method, not three files.

This lesson starts from the finished KitBot program. Select **Start with this lesson's code** if yours is different.
