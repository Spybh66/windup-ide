# A shot for this distance

In `ShotCommands.java`, select **Add the code for me** for the imports. At the start of `aimedShot`, above `return`, add:

```java
Supplier<AngularVelocity> speed = () -> ShotTable.speedFor(FieldConstants.distanceToGoal());
```

Then hand it to both commands. The fork becomes:

```java
c.fork(DriveCommands.aimAtGoal(drive, forward, left), fuel.spinUp(speed));
// Triggers update once a loop. This gives ready a loop to see the launcher's new speed.
c.yield();
c.waitUntil(ready);
```

And the launch:

```java
c.await(fuel.launch(speed));
```

The `c.yield()` is there for a reason that is easy to miss. `launcherReady` compares with the last speed the launcher was
asked for. A trigger looks once a loop, so for the rest of this loop it still has the answer for the old speed. Perry's
`FeedCommands` has the same line and the same comment.

In `RobotContainer.java`, a shot is ready only when the hub is in range. Import
`first.robot.subsystems.fuel.ShotTable` and change `shotReady`:

```java
private final Trigger shotReady =
    fuel.launcherReady
        .and(DriveCommands::facingGoal)
        .and(() -> ShotTable.inRange(FieldConstants.distanceToGoal()));
```
