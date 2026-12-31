# One speed is not enough

The aimed shot turns the robot and waits for the launcher. But the launcher always turns at 70 rotations per second.
Closer to the hub the fuel flies over it, and from farther away it falls short.

You have a table with six distances and their speeds. In this lesson you:

- Find the hub of your own alliance.
- Get a speed for any distance from the table.
- Launch at that speed, and hold back when the hub is too far.

This is what Perry does before every shot. Its tables are at the top of `ShooterSuperstructure.java`: one for the
flywheel, and one for the hood, the part that changes the angle. The KitBot has no hood, so it needs one table.
