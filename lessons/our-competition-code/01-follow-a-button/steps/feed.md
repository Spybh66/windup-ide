# Wait until the shot is ready

`aimedShot` calls [`FeedCommands.feedWhenReady`][feed]. The buttons above this step open `FeedCommands.java` and
`ShooterSuperstructure.java`. The method has four lines. In words:

1. Fork a command that pulls fuel back, away from the flywheel, for a short time.
2. Wait one loop.
3. Wait until the shot is ready. This is the `c.waitUntil` you know.
4. Fork the command that pushes fuel into the shooter.

What does "ready" mean? `aimedShot` passes in a trigger of the shooter,
[`readyToShootAtCurrentTarget`][ready]. Read its `&&`. Its first half is [`isNearGoal`][near]: the flywheel is close to the
speed it was asked for. Its second half asks whether the robot faces the target.

A trigger does not have to be a button. Perry names its conditions as triggers, so a command, a binding and the log
can all use the same one.

Go back to `FeedCommands.java` and look at [`shoot`][shoot]. It runs two commands side by side, one of the tower and one of
the indexer. On line 2 of `my-trace.txt`, write the name of the tower's method.

Answer the question, then select **Check**.

```links
feed: code perry/frc/robot/commands/FeedCommands.java public static void feedWhenReady(
ready: code perry/frc/robot/subsystems/shooter/ShooterSuperstructure.java public final LoggedTrigger readyToShootAtCurrentTarget
near: code perry/frc/robot/subsystems/shooter/ShooterSuperstructure.java public final LoggedTrigger isNearGoal
shoot: code perry/frc/robot/commands/FeedCommands.java public static Command shoot(Tower tower, Indexer indexer)
```
